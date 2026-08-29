const bcrypt = require('bcryptjs');
const prisma = require('../config/prisma');
const ApiError = require('../utils/ApiError');
const { toPublicUser } = require('../utils/serializers');

const publicSelect = {
  id: true,
  matricule: true,
  firstName: true,
  lastName: true,
  email: true,
  phone: true,
  avatar: true,
  function: true,
  direction: true,
  role: true,
  status: true,
  lastSeen: true,
  isActive: true,
  accountStatus: true,
  createdAt: true,
  serviceId: true,
  service: true,
};

async function listUsers({ search, serviceId, role, includeInactive = false } = {}) {
  const where = {
    ...(includeInactive ? {} : { isActive: true }),
    ...(serviceId ? { serviceId } : {}),
    ...(role ? { role } : {}),
    ...(search
      ? {
          OR: [
            { firstName: { contains: search, mode: 'insensitive' } },
            { lastName: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } },
            { matricule: { contains: search, mode: 'insensitive' } },
            { function: { contains: search, mode: 'insensitive' } },
          ],
        }
      : {}),
  };

  return prisma.user.findMany({ where, select: publicSelect, orderBy: { firstName: 'asc' } });
}

async function getUserById(id) {
  const user = await prisma.user.findUnique({ where: { id }, select: publicSelect });
  if (!user) throw ApiError.notFound('Utilisateur introuvable');
  return user;
}

async function updateOwnProfile(userId, data) {
  const allowed = ['firstName', 'lastName', 'phone', 'email', 'avatar'];
  const payload = {};
  for (const key of allowed) {
    if (data[key] !== undefined) payload[key] = data[key];
  }

  if (data.password) {
    payload.password = await bcrypt.hash(data.password, 10);
  }

  const user = await prisma.user.update({ where: { id: userId }, data: payload });
  return toPublicUser(user);
}

async function adminUpdateUser(userId, data) {
  const allowed = ['firstName', 'lastName', 'phone', 'email', 'function', 'direction', 'role', 'serviceId', 'isActive'];
  const payload = {};
  for (const key of allowed) {
    if (data[key] !== undefined) payload[key] = data[key];
  }

  const user = await prisma.user.update({ where: { id: userId }, data: payload, select: publicSelect });
  return user;
}

async function resetPassword(userId, newPassword) {
  const hashed = await bcrypt.hash(newPassword, 10);
  await prisma.user.update({ where: { id: userId }, data: { password: hashed } });
}

async function deactivateUser(userId) {
  return prisma.user.update({ where: { id: userId }, data: { isActive: false, status: 'OFFLINE' }, select: publicSelect });
}

async function reactivateUser(userId) {
  return prisma.user.update({ where: { id: userId }, data: { isActive: true }, select: publicSelect });
}

async function listPendingUsers() {
  return prisma.user.findMany({ where: { accountStatus: 'PENDING' }, select: publicSelect, orderBy: { createdAt: 'asc' } });
}

async function approveUser(userId) {
  return prisma.user.update({ where: { id: userId }, data: { accountStatus: 'APPROVED' }, select: publicSelect });
}

async function rejectUser(userId) {
  return prisma.user.update({ where: { id: userId }, data: { accountStatus: 'REJECTED', isActive: false }, select: publicSelect });
}

async function deleteUser(userId) {
  try {
    await prisma.user.delete({ where: { id: userId } });
  } catch (err) {
    // P2003 = violation de clé étrangère (l'utilisateur a des messages,
    // réactions, etc. liés). On garde volontairement l'historique partagé
    // intact plutôt que de le supprimer en cascade.
    if (err.code === 'P2003') {
      throw ApiError.conflict(
        "Impossible de supprimer cet utilisateur : il a des messages ou conversations associés qui doivent être conservés pour les autres participants. Désactivez le compte à la place."
      );
    }
    throw err;
  }
}

module.exports = {
  publicSelect,
  listUsers,
  getUserById,
  updateOwnProfile,
  adminUpdateUser,
  resetPassword,
  deactivateUser,
  reactivateUser,
  deleteUser,
  listPendingUsers,
  approveUser,
  rejectUser,
};
