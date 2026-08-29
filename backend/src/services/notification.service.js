const prisma = require('../config/prisma');
const { getIO } = require('../socket/ioInstance');

async function createNotification({ userId, type, content, conversationId, messageId }) {
  return prisma.notification.create({
    data: { userId, type, content, conversationId, messageId },
  });
}

// Crée la notification en base ET la pousse en temps réel à l'utilisateur
// concerné (utilisé pour les événements hors flux message, ex: demande
// d'inscription à valider).
async function createAndBroadcast(input) {
  const notification = await createNotification(input);
  const io = getIO();
  if (io) io.to(`user:${input.userId}`).emit('notification:new', notification);
  return notification;
}

async function listForUser(userId) {
  return prisma.notification.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });
}

async function markAsRead(userId, notificationId) {
  return prisma.notification.updateMany({
    where: { id: notificationId, userId },
    data: { isRead: true },
  });
}

async function markAllAsRead(userId) {
  return prisma.notification.updateMany({
    where: { userId, isRead: false },
    data: { isRead: true },
  });
}

async function unreadCount(userId) {
  return prisma.notification.count({ where: { userId, isRead: false } });
}

module.exports = { createNotification, createAndBroadcast, listForUser, markAsRead, markAllAsRead, unreadCount };
