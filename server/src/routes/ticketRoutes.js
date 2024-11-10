const express = require('express');
const ticketController = require('../controllers/ticketController');

const router = express.Router();

router.post('/up', ticketController.handleUpload);

module.exports = router;
