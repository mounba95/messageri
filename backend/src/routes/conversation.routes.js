const router = require('express').Router();
const conversationController = require('../controllers/conversation.controller');
const messageController = require('../controllers/message.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');
const {
  createConversationSchema,
  updateGroupSchema,
  addMembersSchema,
  updateMemberRoleSchema,
} = require('../validators/schemas');

router.use(authenticate);

router.get('/', conversationController.list);
router.post('/', validate(createConversationSchema), conversationController.create);
router.get('/:id', conversationController.getOne);
router.put('/:id', validate(updateGroupSchema), conversationController.updateGroup);
router.post('/:id/members', validate(addMembersSchema), conversationController.addMembers);
router.put('/:id/members/:memberId', validate(updateMemberRoleSchema), conversationController.updateMemberRole);
router.delete('/:id/members/:memberId', conversationController.removeMember);
router.post('/:id/leave', conversationController.leave);
router.post('/:id/read', conversationController.markRead);
router.get('/:conversationId/messages', messageController.list);

module.exports = router;
