const { z } = require('zod');
const asyncHandler = require('../utils/asyncHandler');
const authService = require('../services/auth.service');
const prisma = require('../config/prisma');
const { toPublicUser } = require('../utils/serializers');

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const registerSchema = z.object({
  matricule: z.string().min(1),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email(),
  phone: z.string().optional(),
  password: z.string().min(6),
  function: z.string().optional(),
  direction: z.string().optional(),
  role: z.enum(['ADMIN', 'DIRECTEUR', 'RESPONSABLE', 'AGENT']).optional(),
  serviceId: z.string().optional(),
});

const signupSchema = z.object({
  matricule: z.string().min(1).max(50),
  firstName: z.string().min(1).max(100),
  lastName: z.string().min(1).max(100),
  email: z.string().email(),
  phone: z.string().max(30).optional(),
  password: z.string().min(6),
  serviceId: z.string().uuid().optional(),
});

const login = asyncHandler(async (req, res) => {
  const data = loginSchema.parse(req.body);
  const result = await authService.login(data.email, data.password);
  res.json({ success: true, data: result });
});

// Création de compte par un administrateur (compte utilisable immédiatement).
const register = asyncHandler(async (req, res) => {
  const data = registerSchema.parse(req.body);
  const user = await authService.registerByAdmin(data);
  res.status(201).json({ success: true, data: user });
});

// Auto-inscription publique : compte créé en attente de validation admin.
const signup = asyncHandler(async (req, res) => {
  const data = signupSchema.parse(req.body);
  const user = await authService.selfRegister(data);
  res.status(201).json({ success: true, data: user });
});

const me = asyncHandler(async (req, res) => {
  res.json({ success: true, data: toPublicUser(req.user) });
});

const logout = asyncHandler(async (req, res) => {
  await prisma.user.update({
    where: { id: req.user.id },
    data: { status: 'OFFLINE', lastSeen: new Date() },
  });
  res.json({ success: true });
});

module.exports = { login, register, signup, me, logout };
