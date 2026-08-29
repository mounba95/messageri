const bcrypt = require('bcryptjs');
const prisma = require('../src/config/prisma');
const { signToken } = require('../src/utils/jwt');

// Les tests créent leurs propres utilisateurs (préfixe "test-") plutôt que
// de dépendre des comptes de démonstration seedés, pour ne jamais polluer
// ni casser les données de démo lors d'un `npm test`.
async function createTestUser(overrides = {}) {
  const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const password = await bcrypt.hash('Test@1234', 4);

  const user = await prisma.user.create({
    data: {
      matricule: `TEST-${suffix}`,
      firstName: 'Test',
      lastName: suffix,
      email: `test-${suffix}@direction.test`,
      password,
      role: 'AGENT',
      ...overrides,
    },
  });

  const token = signToken({ sub: user.id, role: user.role });
  return { user, token };
}

async function deleteTestUser(userId) {
  // Supprimer d'abord les conversations auxquelles l'utilisateur a participé
  // fait cascader la suppression de leurs messages (cf. onDelete: Cascade
  // sur Message.conversation), ce qui évite la violation de clé étrangère
  // sur Message.sender (volontairement non cascadée en production).
  const memberships = await prisma.conversationMember.findMany({ where: { userId }, select: { conversationId: true } });
  const conversationIds = memberships.map((m) => m.conversationId);
  if (conversationIds.length > 0) {
    await prisma.conversation.deleteMany({ where: { id: { in: conversationIds } } });
  }
  await prisma.user.delete({ where: { id: userId } }).catch(() => {});
}

module.exports = { createTestUser, deleteTestUser, prisma };
