const prisma = require('../config/prisma');
const ApiError = require('../utils/ApiError');
const { toPublicUser } = require('../utils/serializers');

function userSelect() {
  return {
    id: true,
    firstName: true,
    lastName: true,
    email: true,
    avatar: true,
    function: true,
    direction: true,
    role: true,
    status: true,
    lastSeen: true,
  };
}

async function getUserConversationIds(userId) {
  const members = await prisma.conversationMember.findMany({
    where: { userId, hasLeft: false },
    select: { conversationId: true },
  });
  return members.map((m) => m.conversationId);
}

async function listConversationsForUser(userId) {
  const ids = await getUserConversationIds(userId);
  if (ids.length === 0) return [];

  const conversations = await prisma.conversation.findMany({
    where: { id: { in: ids } },
    include: {
      members: { where: { hasLeft: false }, include: { user: { select: userSelect() } } },
      messages: {
        orderBy: { createdAt: 'desc' },
        take: 1,
        include: { sender: { select: userSelect() }, attachments: true },
      },
    },
    orderBy: { updatedAt: 'desc' },
  });

  const results = await Promise.all(
    conversations.map(async (conv) => {
      const membership = conv.members.find((m) => m.userId === userId);
      const unreadCount = await prisma.message.count({
        where: {
          conversationId: conv.id,
          senderId: { not: userId },
          isDeletedForEveryone: false,
          createdAt: membership?.lastReadAt ? { gt: membership.lastReadAt } : undefined,
        },
      });

      return {
        ...conv,
        lastMessage: conv.messages[0] || null,
        messages: undefined,
        unreadCount,
      };
    })
  );

  return results;
}

async function findExistingPrivateConversation(userId, otherUserId) {
  const conversations = await prisma.conversation.findMany({
    where: {
      type: 'PRIVATE',
      members: { some: { userId } },
    },
    include: { members: true },
  });

  return conversations.find((c) => {
    const memberIds = c.members.filter((m) => !m.hasLeft).map((m) => m.userId);
    return memberIds.length === 2 && memberIds.includes(otherUserId);
  });
}

async function createPrivateConversation(userId, otherUserId) {
  if (userId === otherUserId) {
    throw ApiError.badRequest('Impossible de démarrer une conversation avec soi-même');
  }

  const existing = await findExistingPrivateConversation(userId, otherUserId);
  if (existing) return getConversationById(existing.id, userId);

  const otherUser = await prisma.user.findUnique({ where: { id: otherUserId } });
  if (!otherUser || !otherUser.isActive) {
    throw ApiError.notFound('Utilisateur introuvable');
  }

  const conversation = await prisma.conversation.create({
    data: {
      type: 'PRIVATE',
      createdById: userId,
      members: {
        create: [{ userId }, { userId: otherUserId }],
      },
    },
  });

  return getConversationById(conversation.id, userId);
}

async function createGroupConversation(userId, { name, description, memberIds = [] }) {
  if (!name || !name.trim()) {
    throw ApiError.badRequest('Le nom du groupe est obligatoire');
  }

  const uniqueMemberIds = Array.from(new Set([userId, ...memberIds]));

  const conversation = await prisma.conversation.create({
    data: {
      type: 'GROUP',
      name: name.trim(),
      description,
      createdById: userId,
      members: {
        create: uniqueMemberIds.map((id) => ({
          userId: id,
          role: id === userId ? 'ADMIN' : 'MEMBER',
        })),
      },
    },
  });

  return getConversationById(conversation.id, userId);
}

async function getConversationById(conversationId, userId) {
  const conversation = await prisma.conversation.findUnique({
    where: { id: conversationId },
    include: {
      members: { where: { hasLeft: false }, include: { user: { select: userSelect() } } },
    },
  });

  if (!conversation) throw ApiError.notFound('Conversation introuvable');

  if (userId) {
    const isMember = conversation.members.some((m) => m.userId === userId);
    if (!isMember) throw ApiError.forbidden("Vous n'êtes pas membre de cette conversation");
  }

  return conversation;
}

async function assertMembership(conversationId, userId) {
  const membership = await prisma.conversationMember.findUnique({
    where: { conversationId_userId: { conversationId, userId } },
  });
  if (!membership || membership.hasLeft) {
    throw ApiError.forbidden("Vous n'êtes pas membre de cette conversation");
  }
  return membership;
}

async function updateGroup(conversationId, userId, data) {
  const membership = await assertMembership(conversationId, userId);
  const conversation = await prisma.conversation.findUnique({ where: { id: conversationId } });
  if (conversation.type !== 'GROUP') throw ApiError.badRequest('Cette action concerne uniquement les groupes');
  if (membership.role !== 'ADMIN') throw ApiError.forbidden('Seul un administrateur du groupe peut modifier ces informations');

  return prisma.conversation.update({
    where: { id: conversationId },
    data: {
      name: data.name ?? undefined,
      description: data.description ?? undefined,
      avatar: data.avatar ?? undefined,
    },
  });
}

async function addMembers(conversationId, userId, newMemberIds) {
  const membership = await assertMembership(conversationId, userId);
  if (membership.role !== 'ADMIN') throw ApiError.forbidden('Seul un administrateur peut ajouter des membres');

  for (const memberId of newMemberIds) {
    await prisma.conversationMember.upsert({
      where: { conversationId_userId: { conversationId, userId: memberId } },
      update: { hasLeft: false },
      create: { conversationId, userId: memberId },
    });
  }

  return getConversationById(conversationId, userId);
}

async function updateMemberRole(conversationId, userId, memberIdToUpdate, role) {
  const membership = await assertMembership(conversationId, userId);
  if (membership.role !== 'ADMIN') {
    throw ApiError.forbidden('Seul un administrateur du groupe peut désigner des administrateurs');
  }
  if (!['MEMBER', 'ADMIN'].includes(role)) {
    throw ApiError.badRequest('Rôle invalide');
  }

  await prisma.conversationMember.update({
    where: { conversationId_userId: { conversationId, userId: memberIdToUpdate } },
    data: { role },
  });

  return getConversationById(conversationId, userId);
}

async function removeMember(conversationId, userId, memberIdToRemove) {
  const membership = await assertMembership(conversationId, userId);
  if (membership.role !== 'ADMIN' && userId !== memberIdToRemove) {
    throw ApiError.forbidden('Seul un administrateur peut retirer un membre');
  }

  await prisma.conversationMember.update({
    where: { conversationId_userId: { conversationId, userId: memberIdToRemove } },
    data: { hasLeft: true },
  });
}

async function getTotalUnreadMessageCount(userId) {
  const memberships = await prisma.conversationMember.findMany({
    where: { userId, hasLeft: false },
    select: { conversationId: true, lastReadAt: true },
  });

  const counts = await Promise.all(
    memberships.map((m) =>
      prisma.message.count({
        where: {
          conversationId: m.conversationId,
          senderId: { not: userId },
          isDeletedForEveryone: false,
          createdAt: m.lastReadAt ? { gt: m.lastReadAt } : undefined,
        },
      })
    )
  );

  return counts.reduce((sum, c) => sum + c, 0);
}

async function markAsRead(conversationId, userId) {
  await assertMembership(conversationId, userId);
  await prisma.conversationMember.update({
    where: { conversationId_userId: { conversationId, userId } },
    data: { lastReadAt: new Date() },
  });
}

module.exports = {
  userSelect,
  getUserConversationIds,
  listConversationsForUser,
  createPrivateConversation,
  createGroupConversation,
  getConversationById,
  assertMembership,
  updateGroup,
  addMembers,
  updateMemberRole,
  removeMember,
  markAsRead,
  getTotalUnreadMessageCount,
};
