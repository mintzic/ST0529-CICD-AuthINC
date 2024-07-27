const express = require("express");
const router = express.Router();
const mailController = require("../controllers/mailController");
const jwtMiddleware = require("../middleware/jwtMiddleware");

router.post("/i/:url", jwtMiddleware.verifyToken, mailController.getEmails, mailController.createInviteTask);
router.post("/v", jwtMiddleware.verifyToken, mailController.createVerificationTask);

module.exports = router;
