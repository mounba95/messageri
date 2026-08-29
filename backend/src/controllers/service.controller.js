const asyncHandler = require('../utils/asyncHandler');
const prisma = require('../config/prisma');
const ApiError = require('../utils/ApiError');

// Utilisé par la page d'inscription publique (pas d'infos sensibles exposées).
const publicList = asyncHandler(async (req, res) => {
  const services = await prisma.service.findMany({
    select: { id: true, name: true },
    orderBy: { name: 'asc' },
  });
  res.json({ success: true, data: services });
});

const list = asyncHandler(async (req, res) => {
  const services = await prisma.service.findMany({
    include: { _count: { select: { users: true } } },
    orderBy: { name: 'asc' },
  });
  res.json({ success: true, data: services });
});

const create = asyncHandler(async (req, res) => {
  const { name, direction, description } = req.body;
  if (!name) throw ApiError.badRequest('Le nom du service est obligatoire');

  const service = await prisma.service.create({ data: { name, direction, description } });
  res.status(201).json({ success: true, data: service });
});

const update = asyncHandler(async (req, res) => {
  const { name, direction, description } = req.body;
  const service = await prisma.service.update({
    where: { id: req.params.id },
    data: { name, direction, description },
  });
  res.json({ success: true, data: service });
});

const remove = asyncHandler(async (req, res) => {
  await prisma.service.delete({ where: { id: req.params.id } });
  res.json({ success: true });
});

module.exports = { publicList, list, create, update, remove };
