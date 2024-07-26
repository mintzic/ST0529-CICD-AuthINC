const express = require("express");
const router = express.Router();
const mailController = require("../controllers/mailController");
const jwtMiddleware = require("../middleware/jwtMiddleware");

router.post("/invite/:url", jwtMiddleware.verifyToken, mailController.getEmails, mailController.createInviteTask);
router.post("/verify/:reqId", jwtMiddleware.verifyToken, mailController.createVerificationTask);

module.exports = router;
