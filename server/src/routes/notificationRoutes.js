const express = require("express");
const router = express.Router();
const notificationController = require("../controllers/notificationController");

const jwtMiddleware = require("../middleware/jwtMiddleware");
const siteMiddleware = require("../middleware/siteMiddleware");

router.get("/", notificationController.getAllNotifications);
router.get("/:id", notificationController.getNotificationById);
router.get("/:type/:category", notificationController.getNotificationByTypeCategory);
router.get("/t/:type", notificationController.getNotificationByType);
router.get("/c/:category", notificationController.getNotificationByCategory);

router.get("/s", siteMiddleware.getSiteIdBySiteApiKey, notificationController.getNotificationBySite);
router.get("/s/:type/:category", siteMiddleware.getSiteIdBySiteApiKey, notificationController.getNotificationBySiteTypeCategory);
router.get("/s/t/:type", siteMiddleware.getSiteIdBySiteApiKey, notificationController.getNotificationBySiteType);
router.get("/s/c/:category", siteMiddleware.getSiteIdBySiteApiKey, notificationController.getNotificationBySiteCategory);

router.post("/", jwtMiddleware.verifyToken, siteMiddleware.getSiteIdBySiteApiKey, notificationController.createNotificationTask);
router.delete("/:id", jwtMiddleware.verifyToken, siteMiddleware.getSiteIdBySiteApiKey, notificationController.deleteNotification);

module.exports = router;
