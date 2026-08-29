const asyncHandler = require('../utils/asyncHandler');
const prisma = require('../config/prisma');
const settingsService = require('../services/settings.service');
const conversationService = require('../services/conversation.service');

const stats = asyncHandler(async (req, res) => {
  const [totalUsers, onlineUsers, totalConversations, totalGroups, totalMessages, totalAttachments] = await Promise.all([
    prisma.user.count({ where: { isActive: true } }),
    prisma.user.count({ where: { status: 'ONLINE', isActive: true } }),
    prisma.conversation.count({ where: { type: 'PRIVATE' } }),
    prisma.conversation.count({ where: { type: 'GROUP' } }),
    prisma.message.count(),
    prisma.attachment.count(),
  ]);

  res.json({
    success: true,
    data: { totalUsers, onlineUsers, totalConversations, totalGroups, totalMessages, totalAttachments },
  });
});

const dashboard = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const canSeeOrgWideCounts = ['ADMIN', 'DIRECTEUR'].includes(req.user.role);

  const [totalUsers, onlineUsers, myConversations, myGroups, unreadNotifications, unreadMessages, sentMessages] = await Promise.all([
    canSeeOrgWideCounts ? prisma.user.count({ where: { isActive: true } }) : Promise.resolve(undefined),
    prisma.user.count({ where: { status: 'ONLINE', isActive: true } }),
    prisma.conversationMember.count({ where: { userId, hasLeft: false, conversation: { type: 'PRIVATE' } } }),
    prisma.conversationMember.count({ where: { userId, hasLeft: false, conversation: { type: 'GROUP' } } }),
    prisma.notification.count({ where: { userId, isRead: false } }),
    conversationService.getTotalUnreadMessageCount(userId),
    prisma.message.count({ where: { senderId: userId } }),
  ]);

  res.json({
    success: true,
    data: { totalUsers, onlineUsers, myConversations, myGroups, unreadNotifications, unreadMessages, sentMessages },
  });
});

const getSettings = asyncHandler(async (req, res) => {
  const settings = await prisma.appSettings.upsert({
    where: { id: 'default' },
    update: {},
    create: { id: 'default' },
  });
  res.json({ success: true, data: settings });
});

const updateSettings = asyncHandler(async (req, res) => {
  const { maxFileSizeMb, allowedFileTypes, messageRetentionDays, notificationsEnabled } = req.body;
  const settings = await prisma.appSettings.upsert({
    where: { id: 'default' },
    update: { maxFileSizeMb, allowedFileTypes, messageRetentionDays, notificationsEnabled },
    create: { id: 'default', maxFileSizeMb, allowedFileTypes, messageRetentionDays, notificationsEnabled },
  });
  settingsService.invalidateCache();
  res.json({ success: true, data: settings });
});

module.exports = { stats, dashboard, getSettings, updateSettings };
