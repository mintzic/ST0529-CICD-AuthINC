const express = require('express');
const router = express.Router();

const fileController = require('../controllers/fileController');

router.post('/upload', fileController.upload);
router.delete('/:asset_id', fileController.deleteFile);
router.get('/:asset_id', fileController.getFile);

module.exports = router;
