const asyncHandler = require('../utils/asyncHandler');
const userService = require('../services/user.service');

const list = asyncHandler(async (req, res) => {
  const { search, serviceId, role, includeInactive } = req.query;
  const users = await userService.listUsers({
    search,
    serviceId,
    role,
    includeInactive: includeInactive === 'true' && ['ADMIN', 'DIRECTEUR'].includes(req.user.role),
  });
  res.json({ success: true, data: users });
});

const getById = asyncHandler(async (req, res) => {
  const user = await userService.getUserById(req.params.id);
  res.json({ success: true, data: user });
});

// Un utilisateur modifie son propre profil ; un admin peut modifier n'importe qui
const update = asyncHandler(async (req, res) => {
  const isSelf = req.params.id === req.user.id;
  const isAdmin = ['ADMIN', 'DIRECTEUR'].includes(req.user.role);

  if (!isSelf && !isAdmin) {
    return res.status(403).json({ success: false, message: 'Accès refusé' });
  }

  const user = isAdmin && !isSelf
    ? await userService.adminUpdateUser(req.params.id, req.body)
    : await userService.updateOwnProfile(req.params.id, req.body);

  res.json({ success: true, data: user });
});

const resetPassword = asyncHandler(async (req, res) => {
  await userService.resetPassword(req.params.id, req.body.password);
  res.json({ success: true, message: 'Mot de passe réinitialisé' });
});

const deactivate = asyncHandler(async (req, res) => {
  const user = await userService.deactivateUser(req.params.id);
  res.json({ success: true, data: user });
});

const reactivate = asyncHandler(async (req, res) => {
  const user = await userService.reactivateUser(req.params.id);
  res.json({ success: true, data: user });
});

const remove = asyncHandler(async (req, res) => {
  await userService.deleteUser(req.params.id);
  res.json({ success: true });
});

const listPending = asyncHandler(async (req, res) => {
  const users = await userService.listPendingUsers();
  res.json({ success: true, data: users });
});

const approve = asyncHandler(async (req, res) => {
  const user = await userService.approveUser(req.params.id);
  res.json({ success: true, data: user });
});

const reject = asyncHandler(async (req, res) => {
  const user = await userService.rejectUser(req.params.id);
  res.json({ success: true, data: user });
});

module.exports = { list, getById, update, resetPassword, deactivate, reactivate, remove, listPending, approve, reject };
