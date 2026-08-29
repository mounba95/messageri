// Les groupes sont des Conversation de type GROUP (voir conversation.service).
// Ce controller expose une API dédiée /api/groups par confort, comme demandé
// dans le cahier des charges, sans dupliquer la logique métier.
const asyncHandler = require('../utils/asyncHandler');
const prisma = require('../config/prisma');
const conversationService = require('../services/conversation.service');
const { userSelect } = require('../services/conversation.service');

const list = asyncHandler(async (req, res) => {
  const groups = await prisma.conversation.findMany({
    where: { type: 'GROUP', members: { some: { userId: req.user.id, hasLeft: false } } },
    include: { members: { where: { hasLeft: false }, include: { user: { select: userSelect() } } } },
    orderBy: { updatedAt: 'desc' },
  });
  res.json({ success: true, data: groups });
});

const create = asyncHandler(async (req, res) => {
  const { name, description, memberIds } = req.body;
  const group = await conversationService.createGroupConversation(req.user.id, { name, description, memberIds });
  res.status(201).json({ success: true, data: group });
});

const update = asyncHandler(async (req, res) => {
  const group = await conversationService.updateGroup(req.params.id, req.user.id, req.body);
  res.json({ success: true, data: group });
});

const remove = asyncHandler(async (req, res) => {
  const membership = await conversationService.assertMembership(req.params.id, req.user.id);
  if (membership.role !== 'ADMIN') {
    return res.status(403).json({ success: false, message: 'Seul un administrateur du groupe peut le supprimer' });
  }
  await prisma.conversation.delete({ where: { id: req.params.id } });
  res.json({ success: true });
});

module.exports = { list, create, update, remove };
