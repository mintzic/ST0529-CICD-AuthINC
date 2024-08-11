const express = require("express");
const router = express.Router();
const mailController = require("../controllers/mailController");
const notificationController = require("../controllers/notificationController");

router.post("/m/c", mailController.createEmailTask);
router.post("/m/r", mailController.createResetPasswordTask);
router.post("/m/v", mailController.createVerificationTask);

router.post("/n", notificationController.createNotificationTask);
router.delete("/n", notificationController.deleteNotification);

module.exports = router;
