const express = require("express");
const router = express.Router();
const notificationController = require("../controllers/notificationController");
const jwtMiddleware = require("../middleware/jwtMiddleware");

router.get("/", notificationController.getAllNotifications);
router.get("/:id", notificationController.getNotificationById);
router.get("/:type/:category", notificationController.getNotificationByTypeCategory);
router.get("/t/:type", notificationController.getNotificationByType);
router.get("/c/:category", notificationController.getNotificationByCategory);

router.get("/s/:siteId", jwtMiddleware.verifyToken, notificationController.getNotificationBySite);
router.get("/s/:siteId/:type/:category", jwtMiddleware.verifyToken, notificationController.getNotificationBySiteTypeCategory);
router.get("/s/:siteId/t/:type", jwtMiddleware.verifyToken, notificationController.getNotificationBySiteType);
router.get("/s/:siteId/c/:category", jwtMiddleware.verifyToken, notificationController.getNotificationBySiteCategory);

router.post("/", jwtMiddleware.verifyToken, notificationController.createNotificationTask);
router.delete("/:id", jwtMiddleware.verifyToken, notificationController.deleteNotification);

module.exports = router;
