const router = require('express').Router();
const adminController = require('../controllers/admin.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');
const { validate } = require('../middleware/validate.middleware');
const { updateSettingsSchema } = require('../validators/schemas');

router.use(authenticate);

router.get('/dashboard', adminController.dashboard);
router.get('/stats', requireRole('ADMIN', 'DIRECTEUR'), adminController.stats);
router.get('/settings', requireRole('ADMIN'), adminController.getSettings);
router.put('/settings', requireRole('ADMIN'), validate(updateSettingsSchema), adminController.updateSettings);

module.exports = router;
