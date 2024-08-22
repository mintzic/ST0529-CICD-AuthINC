const express = require("express");
const router = express.Router();
const notificationController = require("../controllers/notificationController");
const roleController = require("../controllers/roleController");
const jwtMiddleware = require("../middleware/jwtMiddleware");
const siteMiddleware = require("../middleware/siteMiddleware");
const logRequestMiddleware = require("../middleware/logRequestMiddleware");

router.get("/", notificationController.getAllNotifications);
router.get("/i", notificationController.getNotificationById);
router.get("/t", notificationController.getNotificationByType);
router.get("/c", notificationController.getNotificationByCategory);
router.get("/u", notificationController.getAllUsersFromSite);
router.get("/p", notificationController.getNotificationLength);
router.get("/t/c", notificationController.getNotificationByTypeCategory);
router.get("/t/a", notificationController.getAllTypes);
router.get("/c/a", notificationController.getAllCategories);

router.get(
  "/s",
  siteMiddleware.getSiteIdBySiteApiKey,
  notificationController.getNotificationBySite,
);
router.get(
  "/s/t",
  siteMiddleware.getSiteIdBySiteApiKey,
  notificationController.getNotificationBySiteType,
);
router.get(
  "/s/c",
  siteMiddleware.getSiteIdBySiteApiKey,
  notificationController.getNotificationBySiteCategory,
);
router.get(
  "/s/t/c",
  siteMiddleware.getSiteIdBySiteApiKey,
  notificationController.getNotificationBySiteTypeCategory,
);

router.post(
  "/",
  jwtMiddleware.verifyToken,
  notificationController.createNotificationTask,
  logRequestMiddleware.logRequestMiddleware,
);

router.get("/a/c",
  jwtMiddleware.verifyToken,
   roleController.checkAdmin,
   roleController.getResult);

router.post(
  "/s/n",
  jwtMiddleware.verifyToken,
  siteMiddleware.getSiteIdBySiteApiKey,
  notificationController.createNotificationTask,
  logRequestMiddleware.logRequestMiddleware,
);


router.post(
  "/s",
  jwtMiddleware.verifyToken,
  notificationController.createNotificationTask,
  logRequestMiddleware.logRequestMiddleware,
);
router.delete(
  "/",
  jwtMiddleware.verifyToken,
  siteMiddleware.getSiteIdBySiteApiKey,
  notificationController.deleteNotification,
  logRequestMiddleware.logRequestMiddleware,
);
router.delete(
  "/c",
  jwtMiddleware.verifyToken,
  siteMiddleware.getSiteIdBySiteApiKey,
  notificationController.deleteNotificationCategory,
  logRequestMiddleware.logRequestMiddleware,
);
router.delete(
  "/t",
  jwtMiddleware.verifyToken,
  siteMiddleware.getSiteIdBySiteApiKey,
  notificationController.deleteNotificationType,
  logRequestMiddleware.logRequestMiddleware,
);

module.exports = router;
