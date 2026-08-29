// Données de démonstration — 100% fictives, à usage de développement uniquement.
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();
const DEMO_PASSWORD = 'Demo@2026';

async function main() {
  console.log('Nettoyage des données existantes...');
  await prisma.notification.deleteMany();
  await prisma.messageRead.deleteMany();
  await prisma.messageDeletion.deleteMany();
  await prisma.messageReaction.deleteMany();
  await prisma.attachment.deleteMany();
  await prisma.message.deleteMany();
  await prisma.conversationMember.deleteMany();
  await prisma.conversation.deleteMany();
  await prisma.user.deleteMany();
  await prisma.service.deleteMany();
  await prisma.appSettings.deleteMany();

  console.log('Création des services...');
  const [direction, informatique, etatCivil, secretariat] = await Promise.all([
    prisma.service.create({ data: { name: 'Direction Générale', direction: 'Direction Générale', description: 'Pilotage et coordination générale' } }),
    prisma.service.create({ data: { name: 'Service Informatique', direction: 'Direction Générale', description: 'Systèmes d\'information et support technique' } }),
    prisma.service.create({ data: { name: 'État Civil', direction: 'Direction Générale', description: 'Gestion des actes et registres d\'état civil' } }),
    prisma.service.create({ data: { name: 'Secrétariat', direction: 'Direction Générale', description: 'Secrétariat général' } }),
  ]);

  console.log('Création des utilisateurs de démonstration...');
  const hashed = await bcrypt.hash(DEMO_PASSWORD, 10);

  const usersData = [
    { matricule: 'DG-0001', firstName: 'Amadou', lastName: 'Diallo', email: 'amadou.diallo@direction.test', function: 'Directeur Général', direction: 'Direction Générale', role: 'DIRECTEUR', serviceId: direction.id },
    { matricule: 'DIR-0002', firstName: 'Fatoumata', lastName: 'Keita', email: 'fatoumata.keita@direction.test', function: 'Directrice des Systèmes d\'Information', direction: 'Direction Générale', role: 'DIRECTEUR', serviceId: informatique.id },
    { matricule: 'RESP-0003', firstName: 'Moussa', lastName: 'Traoré', email: 'moussa.traore@direction.test', function: 'Responsable Informatique', direction: 'Direction Générale', role: 'RESPONSABLE', serviceId: informatique.id },
    { matricule: 'AGT-0004', firstName: 'Aïcha', lastName: 'Coulibaly', email: 'aicha.coulibaly@direction.test', function: 'Agent Informatique', direction: 'Direction Générale', role: 'AGENT', serviceId: informatique.id },
    { matricule: 'AGT-0005', firstName: 'Ibrahim', lastName: 'Sangaré', email: 'ibrahim.sangare@direction.test', function: 'Agent État Civil', direction: 'Direction Générale', role: 'AGENT', serviceId: etatCivil.id },
    { matricule: 'SEC-0006', firstName: 'Mariam', lastName: 'Cissé', email: 'mariam.cisse@direction.test', function: 'Secrétaire de Direction', direction: 'Direction Générale', role: 'AGENT', serviceId: secretariat.id },
    { matricule: 'ADM-0007', firstName: 'Oumar', lastName: 'Konaté', email: 'oumar.konate@direction.test', function: 'Administrateur Système', direction: 'Direction Générale', role: 'ADMIN', serviceId: informatique.id },
  ];

  const users = {};
  for (const data of usersData) {
    const user = await prisma.user.create({ data: { ...data, password: hashed, status: 'OFFLINE' } });
    users[data.matricule] = user;
  }

  console.log('Création des conversations privées...');
  const privateConv = await prisma.conversation.create({
    data: {
      type: 'PRIVATE',
      createdById: users['ADM-0007'].id,
      members: { create: [{ userId: users['ADM-0007'].id }, { userId: users['DG-0001'].id }] },
    },
  });

  await prisma.message.create({
    data: {
      conversationId: privateConv.id,
      senderId: users['ADM-0007'].id,
      content: 'Bonjour Monsieur le Directeur Général, la plateforme de messagerie interne est maintenant opérationnelle.',
      type: 'TEXT',
    },
  });
  await prisma.message.create({
    data: {
      conversationId: privateConv.id,
      senderId: users['DG-0001'].id,
      content: 'Très bien, merci pour votre travail.',
      type: 'TEXT',
    },
  });

  console.log('Création des groupes de démonstration...');
  const groupsData = [
    {
      name: 'Direction Générale',
      description: 'Échanges de la Direction Générale',
      creator: users['DG-0001'],
      memberIds: [users['DG-0001'].id, users['DIR-0002'].id, users['SEC-0006'].id, users['ADM-0007'].id],
      firstMessage: 'Réunion de coordination fixée à 10h ce jeudi.',
    },
    {
      name: 'Service Informatique',
      description: 'Équipe informatique',
      creator: users['DIR-0002'],
      memberIds: [users['DIR-0002'].id, users['RESP-0003'].id, users['AGT-0004'].id, users['ADM-0007'].id],
      firstMessage: 'Maintenance du serveur prévue ce week-end.',
    },
    {
      name: 'État Civil',
      description: 'Service État Civil',
      creator: users['RESP-0003'],
      memberIds: [users['RESP-0003'].id, users['AGT-0005'].id],
      firstMessage: 'Merci de transmettre le rapport mensuel avant vendredi.',
    },
    {
      name: 'Réunions',
      description: 'Planification des réunions de direction',
      creator: users['DG-0001'],
      memberIds: [users['DG-0001'].id, users['DIR-0002'].id, users['RESP-0003'].id],
      firstMessage: 'Ordre du jour de la prochaine réunion en pièce jointe.',
    },
    {
      name: 'Coordination régionale',
      description: 'Coordination avec les services régionaux',
      creator: users['DG-0001'],
      memberIds: [users['DG-0001'].id, users['DIR-0002'].id, users['AGT-0005'].id, users['SEC-0006'].id],
      firstMessage: 'Bienvenue dans le groupe de coordination régionale.',
    },
  ];

  for (const g of groupsData) {
    const group = await prisma.conversation.create({
      data: {
        type: 'GROUP',
        name: g.name,
        description: g.description,
        createdById: g.creator.id,
        members: {
          create: g.memberIds.map((id) => ({ userId: id, role: id === g.creator.id ? 'ADMIN' : 'MEMBER' })),
        },
      },
    });

    await prisma.message.create({
      data: {
        conversationId: group.id,
        senderId: g.creator.id,
        content: g.firstMessage,
        type: 'TEXT',
      },
    });
  }

  await prisma.appSettings.create({ data: { id: 'default' } });

  console.log('\nSeed terminé avec succès.');
  console.log(`Mot de passe pour tous les comptes de démonstration : ${DEMO_PASSWORD}`);
  console.table(usersData.map((u) => ({ role: u.role, email: u.email, matricule: u.matricule })));
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
