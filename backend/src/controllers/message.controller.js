const asyncHandler = require('../utils/asyncHandler');
const messageService = require('../services/message.service');
const { broadcastNewMessage, broadcastDelivery, broadcastMessageUpdate, broadcastMessageDeleted } = require('../socket/emit');
const ApiError = require('../utils/ApiError');

const list = asyncHandler(async (req, res) => {
  const { cursor, limit } = req.query;
  const { messages, deliveredMessageIds } = await messageService.listMessages(req.params.conversationId, req.user.id, {
    cursor,
    limit,
  });
  if (deliveredMessageIds.length) {
    broadcastDelivery(req.params.conversationId, deliveredMessageIds, [req.user.id]);
  }
  res.json({ success: true, data: messages });
});

const create = asyncHandler(async (req, res) => {
  const { conversationId, content, type, replyToId, attachments } = req.body;
  if (!conversationId) throw ApiError.badRequest('conversationId requis');

  const message = await messageService.createMessage(conversationId, req.user.id, {
    content,
    type,
    replyToId,
    attachments: attachments || [],
  });

  await broadcastNewMessage(message);
  res.status(201).json({ success: true, data: message });
});

const forward = asyncHandler(async (req, res) => {
  const { targetConversationIds } = req.body;
  const messages = await messageService.forwardMessage(req.user.id, req.params.id, targetConversationIds || []);
  await Promise.all(messages.map(broadcastNewMessage));
  res.status(201).json({ success: true, data: messages });
});

const update = asyncHandler(async (req, res) => {
  const message = await messageService.editMessage(req.params.id, req.user.id, req.body.content);
  broadcastMessageUpdate(message);
  res.json({ success: true, data: message });
});

const remove = asyncHandler(async (req, res) => {
  const scope = req.query.scope === 'everyone' ? 'everyone' : 'me';
  const result = await messageService.deleteMessage(req.params.id, req.user.id, scope);

  if (scope === 'everyone') {
    broadcastMessageUpdate(result);
    broadcastMessageDeleted(result.conversationId, result.id, scope);
  }

  res.json({ success: true, data: result });
});

const addReaction = asyncHandler(async (req, res) => {
  const message = await messageService.addReaction(req.params.id, req.user.id, req.body.emoji);
  broadcastMessageUpdate(message);
  res.json({ success: true, data: message });
});

const removeReaction = asyncHandler(async (req, res) => {
  const message = await messageService.removeReaction(req.params.id, req.user.id, req.body.emoji);
  broadcastMessageUpdate(message);
  res.json({ success: true, data: message });
});

const info = asyncHandler(async (req, res) => {
  const data = await messageService.getMessageInfo(req.params.id, req.user.id);
  res.json({ success: true, data });
});

module.exports = { list, create, forward, update, remove, addReaction, removeReaction, info };
