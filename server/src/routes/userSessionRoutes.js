const express = require('express');
const router = express.Router();
const userSessionController = require('../controllers/userSessionController');
const jwtMiddleware = require('../middleware/jwtMiddleware');

router.get("/", jwtMiddleware.verifyTokenUserIdSiteId, userSessionController.getUserSession);

module.exports = router;