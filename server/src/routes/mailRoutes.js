const express = require("express");
const multer = require("multer");
const router = express.Router();
const mailController = require("../controllers/mailController");
const jwtMiddleware = require("../middleware/jwtMiddleware");

const upload = multer();

router.post("/i", upload.single("file"), mailController.getEmails, mailController.createInviteTask);
router.post("/v", jwtMiddleware.verifyToken, mailController.createVerificationTask);
router.post("/r", jwtMiddleware.verifyToken, mailController.createResetPasswordTask);

module.exports = router;
