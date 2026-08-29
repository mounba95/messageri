const router = require('express').Router();
const messageController = require('../controllers/message.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');
const {
  createMessageSchema,
  updateMessageSchema,
  reactionSchema,
  forwardMessageSchema,
} = require('../validators/schemas');

router.use(authenticate);

router.post('/', validate(createMessageSchema), messageController.create);
router.get('/:id/info', messageController.info);
router.put('/:id', validate(updateMessageSchema), messageController.update);
router.delete('/:id', messageController.remove);
router.post('/:id/forward', validate(forwardMessageSchema), messageController.forward);
router.post('/:id/reactions', validate(reactionSchema), messageController.addReaction);
router.delete('/:id/reactions', validate(reactionSchema), messageController.removeReaction);

module.exports = router;
