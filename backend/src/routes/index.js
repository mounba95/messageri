const router = require('express').Router();

router.use('/auth', require('./auth.routes'));
router.use('/users', require('./user.routes'));
router.use('/conversations', require('./conversation.routes'));
router.use('/messages', require('./message.routes'));
router.use('/groups', require('./group.routes'));
router.use('/notifications', require('./notification.routes'));
router.use('/upload', require('./upload.routes'));
router.use('/services', require('./service.routes'));
router.use('/admin', require('./admin.routes'));
router.use('/search', require('./search.routes'));

module.exports = router;
