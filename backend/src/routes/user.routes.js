const router = require('express').Router();
const userController = require('../controllers/user.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');
const { validate } = require('../middleware/validate.middleware');
const { updateUserSchema, resetPasswordSchema } = require('../validators/schemas');

router.use(authenticate);

// Routes fixes AVANT '/:id' pour éviter que "pending" soit interprété comme un id.
router.get('/pending', requireRole('ADMIN'), userController.listPending);

router.get('/', userController.list);
router.get('/:id', userController.getById);
router.put('/:id', validate(updateUserSchema), userController.update);
router.post('/:id/reset-password', requireRole('ADMIN'), validate(resetPasswordSchema), userController.resetPassword);
router.post('/:id/deactivate', requireRole('ADMIN'), userController.deactivate);
router.post('/:id/reactivate', requireRole('ADMIN'), userController.reactivate);
router.post('/:id/approve', requireRole('ADMIN'), userController.approve);
router.post('/:id/reject', requireRole('ADMIN'), userController.reject);
router.delete('/:id', requireRole('ADMIN'), userController.remove);

module.exports = router;
