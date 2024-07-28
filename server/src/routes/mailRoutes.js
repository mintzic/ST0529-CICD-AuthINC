const express = require("express");
const router = express.Router();
const mailController = require("../controllers/mailController");
const jwtMiddleware = require("../middleware/jwtMiddleware");

router.post("/i", jwtMiddleware.verifyToken, mailController.getEmails, mailController.createInviteTask);
router.post("/v", jwtMiddleware.verifyToken, mailController.createVerificationTask);
router.post("/r", jwtMiddleware.verifyToken, mailController.createResetPasswordTask);

module.exports = router;
