const prisma = require('../config/prisma');
const notificationService = require('../services/notification.service');
const { getIO } = require('./ioInstance');

function conversationRoom(conversationId) {
  return `conversation:${conversationId}`;
}

function userRoom(userId) {
  return `user:${userId}`;
}

// Diffuse un nouveau message aux membres connectés de la conversation,
// marque "livré" (coche double grise) pour les destinataires actuellement
// en ligne, et crée une notification persistante pour tous les destinataires.
async function broadcastNewMessage(message) {
  const io = getIO();
  if (!io) return;

  io.to(conversationRoom(message.conversationId)).emit('message:receive', message);

  const members = await prisma.conversationMember.findMany({
    where: { conversationId: message.conversationId, hasLeft: false, userId: { not: message.senderId } },
    include: { user: { select: { status: true } } },
  });

  const onlineMemberIds = members.filter((m) => m.user.status === 'ONLINE').map((m) => m.userId);
  if (onlineMemberIds.length) {
    await Promise.all(
      onlineMemberIds.map((userId) =>
        prisma.messageDelivery.upsert({
          where: { messageId_userId: { messageId: message.id, userId } },
          update: {},
          create: { messageId: message.id, userId },
        })
      )
    );
    broadcastDelivery(message.conversationId, [message.id], onlineMemberIds);
  }

  const conversation = await prisma.conversation.findUnique({ where: { id: message.conversationId } });
  const senderName = `${message.sender.firstName} ${message.sender.lastName}`;
  const preview = message.content || (message.type === 'IMAGE' ? 'Image' : 'Pièce jointe');
  const label = conversation.type === 'GROUP' ? `${senderName} (${conversation.name})` : senderName;

  for (const member of members) {
    const notification = await notificationService.createNotification({
      userId: member.userId,
      type: 'NEW_MESSAGE',
      content: `${label}: ${preview}`,
      conversationId: message.conversationId,
      messageId: message.id,
    });
    io.to(userRoom(member.userId)).emit('notification:new', notification);
  }
}

// messageIds livrés à userIds (double grise) — utilisé aussi bien pour la
// livraison instantanée (destinataire en ligne) que pour le rattrapage
// (destinataire hors ligne qui recharge la conversation plus tard).
function broadcastDelivery(conversationId, messageIds, userIds) {
  const io = getIO();
  if (!io) return;
  io.to(conversationRoom(conversationId)).emit('message:delivered', { conversationId, messageIds, userIds });
}

function broadcastMessageUpdate(message) {
  const io = getIO();
  if (!io) return;
  io.to(conversationRoom(message.conversationId)).emit('message:update', message);
}

function broadcastMessageDeleted(conversationId, messageId, scope) {
  const io = getIO();
  if (!io) return;
  io.to(conversationRoom(conversationId)).emit('message:delete', { messageId, scope });
}

module.exports = {
  conversationRoom,
  userRoom,
  broadcastNewMessage,
  broadcastDelivery,
  broadcastMessageUpdate,
  broadcastMessageDeleted,
};
