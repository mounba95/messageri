const asyncHandler = require('../utils/asyncHandler');
const notificationService = require('../services/notification.service');

const list = asyncHandler(async (req, res) => {
  const notifications = await notificationService.listForUser(req.user.id);
  res.json({ success: true, data: notifications });
});

const unreadCount = asyncHandler(async (req, res) => {
  const count = await notificationService.unreadCount(req.user.id);
  res.json({ success: true, data: { count } });
});

const markRead = asyncHandler(async (req, res) => {
  await notificationService.markAsRead(req.user.id, req.params.id);
  res.json({ success: true });
});

const markAllRead = asyncHandler(async (req, res) => {
  await notificationService.markAllAsRead(req.user.id);
  res.json({ success: true });
});

module.exports = { list, unreadCount, markRead, markAllRead };
