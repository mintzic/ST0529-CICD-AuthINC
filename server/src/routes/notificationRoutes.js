const express = require("express");
const router = express.Router();
const notificationController = require("../controllers/notificationController");

const jwtMiddleware = require("../middleware/jwtMiddleware");
const siteMiddleware = require("../middleware/siteMiddleware");

router.get("/", notificationController.getAllNotifications);
router.get("/i", notificationController.getNotificationById);
router.get("/t", notificationController.getNotificationByType);
router.get("/c", notificationController.getNotificationByCategory);
router.get("/u", notificationController.getAllUsersFromSite);
router.get("/p", notificationController.getNotificationLength);
router.get("/t/c", notificationController.getNotificationByTypeCategory);
router.get("/t/a", notificationController.getAllTypes);
router.get("/c/a", notificationController.getAllCategories);

router.get("/s", siteMiddleware.getSiteIdBySiteApiKey, notificationController.getNotificationBySite);
router.get("/s/t", siteMiddleware.getSiteIdBySiteApiKey, notificationController.getNotificationBySiteType);
router.get("/s/c", siteMiddleware.getSiteIdBySiteApiKey, notificationController.getNotificationBySiteCategory);
router.get("/s/t/c", siteMiddleware.getSiteIdBySiteApiKey, notificationController.getNotificationBySiteTypeCategory);

// Debug mode
// router.post("/", notificationController.createNotificationTask);

router.post("/", jwtMiddleware.verifyToken, notificationController.createNotificationTask);
router.post("/s", jwtMiddleware.verifyToken, siteMiddleware.getSiteIdBySiteApiKey, notificationController.createNotificationTask);
router.delete("/", jwtMiddleware.verifyToken, siteMiddleware.getSiteIdBySiteApiKey, notificationController.deleteNotification);

module.exports = router;
