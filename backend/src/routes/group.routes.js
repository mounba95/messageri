const router = require('express').Router();
const groupController = require('../controllers/group.controller');
const conversationController = require('../controllers/conversation.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');
const { createGroupSchema, updateGroupSchema, addMembersSchema, updateMemberRoleSchema } = require('../validators/schemas');

router.use(authenticate);

router.get('/', groupController.list);
router.post('/', validate(createGroupSchema), groupController.create);
router.put('/:id', validate(updateGroupSchema), groupController.update);
router.delete('/:id', groupController.remove);
router.post('/:id/members', validate(addMembersSchema), conversationController.addMembers);
router.put('/:id/members/:memberId', validate(updateMemberRoleSchema), conversationController.updateMemberRole);
router.delete('/:id/members/:memberId', conversationController.removeMember);

module.exports = router;
