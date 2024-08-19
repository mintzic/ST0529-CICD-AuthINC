const express = require("express");
const multer = require("multer");
const router = express.Router();
const mailController = require("../controllers/mailController");

const jwtMiddleware = require("../middleware/jwtMiddleware");
const siteMiddleware = require("../middleware/siteMiddleware");
const logRequestMiddleware = require("../middleware/logRequestMiddleware");

const upload = multer();

router.post(
  "/c",
  jwtMiddleware.verifyToken,
  siteMiddleware.getSiteIdBySiteApiKey,
  mailController.createEmailTask,
  logRequestMiddleware.logRequestMiddleware,
);
router.post(
  "/i",
  upload.single("file"),
  jwtMiddleware.verifyToken,
  siteMiddleware.getSiteIdBySiteApiKey,
  mailController.getEmails,
  mailController.createInviteTask,
  logRequestMiddleware.logRequestMiddleware,
);
router.post(
  "/v",
  mailController.createVerificationTask,
  logRequestMiddleware.logRequestMiddleware,
);
router.post(
  "/r",
  jwtMiddleware.verifyToken,
  siteMiddleware.getSiteIdBySiteApiKey,
  mailController.createResetPasswordTask,
  logRequestMiddleware.logRequestMiddleware,
);

module.exports = router;
