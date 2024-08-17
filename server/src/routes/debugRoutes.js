const express = require("express");
const router = express.Router();

const mailController = require("../controllers/mailController");
const notificationController = require("../controllers/notificationController");
const logRequestMiddleware = require("../middleware/logRequestMiddleware");

router.post(
  "/m/c",
  mailController.createEmailTask,
  logRequestMiddleware.logRequestMiddleware,
);
router.post(
  "/m/r",
  mailController.createResetPasswordTask,
  logRequestMiddleware.logRequestMiddleware,
);
router.post(
  "/m/v",
  mailController.createVerificationTask,
  logRequestMiddleware.logRequestMiddleware,
);

router.post(
  "/n",
  notificationController.createNotificationTask,
  logRequestMiddleware.logRequestMiddleware,
);
router.delete(
  "/n",
  notificationController.deleteNotification,
  logRequestMiddleware.logRequestMiddleware,
);

module.exports = router;
