const asyncHandler = require('../utils/asyncHandler');
const conversationService = require('../services/conversation.service');
const { getIO } = require('../socket/ioInstance');

const list = asyncHandler(async (req, res) => {
  const conversations = await conversationService.listConversationsForUser(req.user.id);
  res.json({ success: true, data: conversations });
});

const getOne = asyncHandler(async (req, res) => {
  const conversation = await conversationService.getConversationById(req.params.id, req.user.id);
  res.json({ success: true, data: conversation });
});

// Crée soit une conversation privée (userId fourni) soit un groupe (type=GROUP, name, memberIds)
const create = asyncHandler(async (req, res) => {
  const { type, userId, name, description, memberIds } = req.body;

  let conversation;
  if (type === 'GROUP') {
    conversation = await conversationService.createGroupConversation(req.user.id, { name, description, memberIds });
  } else {
    conversation = await conversationService.createPrivateConversation(req.user.id, userId);
  }

  res.status(201).json({ success: true, data: conversation });
});

const updateGroup = asyncHandler(async (req, res) => {
  const conversation = await conversationService.updateGroup(req.params.id, req.user.id, req.body);
  res.json({ success: true, data: conversation });
});

const addMembers = asyncHandler(async (req, res) => {
  const conversation = await conversationService.addMembers(req.params.id, req.user.id, req.body.memberIds || []);
  const io = getIO();
  if (io) {
    (req.body.memberIds || []).forEach((id) => io.to(`user:${id}`).emit('conversation:added', conversation));
  }
  res.json({ success: true, data: conversation });
});

const updateMemberRole = asyncHandler(async (req, res) => {
  const conversation = await conversationService.updateMemberRole(req.params.id, req.user.id, req.params.memberId, req.body.role);
  res.json({ success: true, data: conversation });
});

const removeMember = asyncHandler(async (req, res) => {
  await conversationService.removeMember(req.params.id, req.user.id, req.params.memberId);
  res.json({ success: true });
});

const leave = asyncHandler(async (req, res) => {
  await conversationService.removeMember(req.params.id, req.user.id, req.user.id);
  res.json({ success: true });
});

const markRead = asyncHandler(async (req, res) => {
  await conversationService.markAsRead(req.params.id, req.user.id);
  res.json({ success: true });
});

module.exports = { list, getOne, create, updateGroup, addMembers, updateMemberRole, removeMember, leave, markRead };
