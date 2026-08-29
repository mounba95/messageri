const router = require('express').Router();
const uploadController = require('../controllers/upload.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { upload, uploadAvatar, uploadAudio, attachUploadSettings } = require('../middleware/upload.middleware');

router.use(authenticate);

router.post('/', attachUploadSettings, upload.single('file'), uploadController.uploadFile);
router.post('/avatar', uploadAvatar.single('avatar'), uploadController.uploadAvatar);
router.post('/audio', uploadAudio.single('audio'), uploadController.uploadAudio);

module.exports = router;
