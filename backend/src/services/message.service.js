const prisma = require('../config/prisma');
const ApiError = require('../utils/ApiError');
const { assertMembership, userSelect } = require('./conversation.service');

// Fenêtre au-delà de laquelle un message ne peut plus être modifié, ni
// supprimé "pour tout le monde" (la suppression "pour moi" reste toujours
// possible, elle ne concerne que soi-même).
const EDIT_WINDOW_MS = 15 * 60 * 1000;

function assertWithinEditWindow(message) {
  if (Date.now() - new Date(message.createdAt).getTime() > EDIT_WINDOW_MS) {
    throw ApiError.forbidden('Ce message a été envoyé il y a plus de 15 minutes, cette action n\'est plus possible.');
  }
}

const messageInclude = {
  sender: { select: userSelect() },
  attachments: true,
  reactions: { include: { user: { select: userSelect() } } },
  reads: true,
  deliveries: true,
  replyTo: {
    include: { sender: { select: userSelect() }, attachments: true },
  },
  forwardedFrom: {
    include: { sender: { select: userSelect() }, attachments: true },
  },
};

async function markMessagesDelivered(messageIds, userId) {
  if (!messageIds.length) return;
  await Promise.all(
    messageIds.map((messageId) =>
      prisma.messageDelivery.upsert({
        where: { messageId_userId: { messageId, userId } },
        update: {},
        create: { messageId, userId },
      })
    )
  );
}

async function listMessages(conversationId, userId, { cursor, limit = 30 } = {}) {
  await assertMembership(conversationId, userId);

  const messages = await prisma.message.findMany({
    where: {
      conversationId,
      deletions: { none: { userId } },
    },
    include: messageInclude,
    orderBy: { createdAt: 'desc' },
    take: Number(limit),
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
  });

  // Charger la conversation = le message a atteint l'appareil du
  // destinataire : coche "livré" (double grise), même s'il ne l'a pas
  // encore lu. Couvre le cas où il était hors ligne à l'envoi.
  const deliveredMessageIds = messages
    .filter((m) => m.senderId !== userId && !m.deliveries.some((d) => d.userId === userId))
    .map((m) => m.id);
  await markMessagesDelivered(deliveredMessageIds, userId);

  return { messages: messages.reverse(), deliveredMessageIds };
}

async function createMessage(conversationId, senderId, { content, type = 'TEXT', replyToId, forwardedFromId, attachments = [] }) {
  await assertMembership(conversationId, senderId);

  if (!content && attachments.length === 0) {
    throw ApiError.badRequest('Un message doit contenir du texte ou une pièce jointe');
  }

  const message = await prisma.message.create({
    data: {
      conversationId,
      senderId,
      content: content || null,
      type,
      replyToId: replyToId || null,
      forwardedFromId: forwardedFromId || null,
      attachments: {
        create: attachments.map((a) => ({
          fileName: a.fileName,
          fileUrl: a.fileUrl,
          storageKey: a.storageKey || null,
          mimeType: a.mimeType,
          fileSize: a.fileSize,
        })),
      },
    },
    include: messageInclude,
  });

  await prisma.conversation.update({
    where: { id: conversationId },
    data: { updatedAt: new Date() },
  });

  return message;
}

async function forwardMessage(userId, originalMessageId, targetConversationIds) {
  const original = await prisma.message.findUnique({
    where: { id: originalMessageId },
    include: { attachments: true },
  });
  if (!original) throw ApiError.notFound('Message introuvable');

  const results = [];
  for (const conversationId of targetConversationIds) {
    const msg = await createMessage(conversationId, userId, {
      content: original.content,
      type: original.type,
      forwardedFromId: original.id,
      attachments: original.attachments.map((a) => ({
        fileName: a.fileName,
        fileUrl: a.fileUrl,
        storageKey: a.storageKey,
        mimeType: a.mimeType,
        fileSize: a.fileSize,
      })),
    });
    results.push(msg);
  }
  return results;
}

async function editMessage(messageId, userId, content) {
  const message = await prisma.message.findUnique({ where: { id: messageId } });
  if (!message) throw ApiError.notFound('Message introuvable');
  if (message.senderId !== userId) throw ApiError.forbidden('Vous ne pouvez modifier que vos propres messages');
  if (message.isDeletedForEveryone) throw ApiError.badRequest('Message supprimé');
  assertWithinEditWindow(message);

  return prisma.message.update({
    where: { id: messageId },
    data: { content, isEdited: true },
    include: messageInclude,
  });
}

async function deleteMessage(messageId, userId, scope) {
  const message = await prisma.message.findUnique({ where: { id: messageId } });
  if (!message) throw ApiError.notFound('Message introuvable');

  if (scope === 'everyone') {
    if (message.senderId !== userId) {
      throw ApiError.forbidden('Vous ne pouvez supprimer pour tout le monde que vos propres messages');
    }
    assertWithinEditWindow(message);
    return prisma.message.update({
      where: { id: messageId },
      data: { isDeletedForEveryone: true, content: null },
      include: messageInclude,
    });
  }

  await prisma.messageDeletion.upsert({
    where: { messageId_userId: { messageId, userId } },
    update: {},
    create: { messageId, userId },
  });
  return { id: messageId, deletedForMe: true };
}

async function addReaction(messageId, userId, emoji) {
  await prisma.messageReaction.upsert({
    where: { messageId_userId_emoji: { messageId, userId, emoji } },
    update: {},
    create: { messageId, userId, emoji },
  });
  return prisma.message.findUnique({ where: { id: messageId }, include: messageInclude });
}

async function removeReaction(messageId, userId, emoji) {
  await prisma.messageReaction.deleteMany({ where: { messageId, userId, emoji } });
  return prisma.message.findUnique({ where: { id: messageId }, include: messageInclude });
}

async function markMessagesRead(conversationId, userId, messageIds) {
  await assertMembership(conversationId, userId);

  const ids = messageIds && messageIds.length
    ? messageIds
    : (await prisma.message.findMany({
        where: { conversationId, senderId: { not: userId } },
        select: { id: true },
      })).map((m) => m.id);

  await Promise.all(
    ids.map((messageId) =>
      prisma.messageRead.upsert({
        where: { messageId_userId: { messageId, userId } },
        update: {},
        create: { messageId, userId },
      })
    )
  );

  await prisma.conversationMember.update({
    where: { conversationId_userId: { conversationId, userId } },
    data: { lastReadAt: new Date() },
  });

  return ids;
}

// Détail de lecture par destinataire (statut lu/non lu + date de lecture),
// à la manière du "Infos du message" de WhatsApp/Telegram.
async function getMessageInfo(messageId, requesterId) {
  const message = await prisma.message.findUnique({
    where: { id: messageId },
    include: {
      sender: { select: userSelect() },
      reads: { include: { user: { select: userSelect() } } },
      deliveries: true,
      conversation: {
        include: { members: { where: { hasLeft: false }, include: { user: { select: userSelect() } } } },
      },
    },
  });
  if (!message) throw ApiError.notFound('Message introuvable');
  await assertMembership(message.conversationId, requesterId);

  const recipients = message.conversation.members
    .filter((m) => m.userId !== message.senderId)
    .map((m) => {
      const read = message.reads.find((r) => r.userId === m.userId);
      const delivered = message.deliveries.find((d) => d.userId === m.userId);
      return {
        user: m.user,
        isRead: Boolean(read),
        readAt: read?.readAt || null,
        isDelivered: Boolean(delivered),
        deliveredAt: delivered?.deliveredAt || null,
      };
    });

  return {
    id: message.id,
    content: message.content,
    type: message.type,
    createdAt: message.createdAt,
    isEdited: message.isEdited,
    sender: message.sender,
    recipients,
  };
}

module.exports = {
  messageInclude,
  EDIT_WINDOW_MS,
  listMessages,
  createMessage,
  forwardMessage,
  editMessage,
  deleteMessage,
  addReaction,
  removeReaction,
  markMessagesRead,
  markMessagesDelivered,
  getMessageInfo,
};
