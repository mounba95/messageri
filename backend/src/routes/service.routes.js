const router = require('express').Router();
const serviceController = require('../controllers/service.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');
const { validate } = require('../middleware/validate.middleware');
const { serviceSchema } = require('../validators/schemas');

router.get('/public', serviceController.publicList);

router.use(authenticate);

router.get('/', serviceController.list);
router.post('/', requireRole('ADMIN', 'DIRECTEUR'), validate(serviceSchema), serviceController.create);
router.put('/:id', requireRole('ADMIN', 'DIRECTEUR'), validate(serviceSchema.partial()), serviceController.update);
router.delete('/:id', requireRole('ADMIN'), serviceController.remove);

module.exports = router;
