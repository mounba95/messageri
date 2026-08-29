const bcrypt = require('bcryptjs');
const prisma = require('../config/prisma');
const ApiError = require('../utils/ApiError');
const { signToken } = require('../utils/jwt');
const { toPublicUser } = require('../utils/serializers');
const notificationService = require('./notification.service');

async function login(email, password) {
  const user = await prisma.user.findUnique({ where: { email }, include: { service: true } });
  if (!user) {
    throw ApiError.unauthorized('Identifiants incorrects');
  }

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) {
    throw ApiError.unauthorized('Identifiants incorrects');
  }

  // Le mot de passe est vérifié avant de révéler la raison précise du refus
  // d'accès (évite de renseigner le statut d'un compte à quelqu'un qui n'a
  // pas le bon mot de passe).
  if (user.accountStatus === 'PENDING') {
    throw ApiError.forbidden("Votre compte est en attente de validation par un administrateur.");
  }
  if (user.accountStatus === 'REJECTED') {
    throw ApiError.forbidden('Votre demande de compte a été refusée. Contactez un administrateur.');
  }
  if (!user.isActive) {
    throw ApiError.unauthorized('Identifiants incorrects');
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { status: 'ONLINE', lastSeen: new Date() },
  });

  const token = signToken({ sub: user.id, role: user.role });
  return { token, user: toPublicUser(user) };
}

// Réservé aux administrateurs (création directe, compte utilisable
// immédiatement — accountStatus reste APPROVED par défaut).
async function registerByAdmin(data) {
  const existing = await prisma.user.findFirst({
    where: { OR: [{ email: data.email }, { matricule: data.matricule }] },
  });
  if (existing) {
    throw ApiError.conflict('Un utilisateur avec cet email ou ce matricule existe déjà');
  }

  const hashed = await bcrypt.hash(data.password, 10);
  const user = await prisma.user.create({
    data: {
      matricule: data.matricule,
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      phone: data.phone,
      password: hashed,
      function: data.function,
      direction: data.direction,
      role: data.role || 'AGENT',
      serviceId: data.serviceId || null,
    },
  });

  return toPublicUser(user);
}

// Auto-inscription publique (page de connexion) : compte créé en attente
// (`PENDING`), rôle toujours AGENT (jamais choisi par l'utilisateur lui-même),
// inutilisable tant qu'un administrateur ne l'a pas approuvé.
async function selfRegister(data) {
  const existing = await prisma.user.findFirst({
    where: { OR: [{ email: data.email }, { matricule: data.matricule }] },
  });
  if (existing) {
    throw ApiError.conflict('Un utilisateur avec cet email ou ce matricule existe déjà');
  }

  const hashed = await bcrypt.hash(data.password, 10);
  const user = await prisma.user.create({
    data: {
      matricule: data.matricule,
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      phone: data.phone,
      password: hashed,
      role: 'AGENT',
      serviceId: data.serviceId || null,
      accountStatus: 'PENDING',
    },
  });

  const admins = await prisma.user.findMany({ where: { role: 'ADMIN', isActive: true }, select: { id: true } });
  await Promise.all(
    admins.map((admin) =>
      notificationService.createAndBroadcast({
        userId: admin.id,
        type: 'SYSTEM',
        content: `${data.firstName} ${data.lastName} a demandé la création d'un compte — validation requise.`,
      })
    )
  );

  return toPublicUser(user);
}

module.exports = { login, registerByAdmin, selfRegister };
