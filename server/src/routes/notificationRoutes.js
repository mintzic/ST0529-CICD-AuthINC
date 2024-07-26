const express = require("express");
const router = express.Router();
const notificationController = require("../controllers/notificationController");
const jwtMiddleware = require("../middleware/jwtMiddleware");

router.get("/all", notificationController.getAllNotifications);
router.get("/:id", notificationController.getNotificationById);
router.get("/type/:type", notificationController.getNotificationByType);
router.get("/category/:category", notificationController.getNotificationByCategory);

router.get("/site/:siteId", jwtMiddleware.verifyToken, notificationController.getNotificationBySite);
router.get("/site/:siteId/type/:type", jwtMiddleware.verifyToken, notificationController.getNotificationBySiteType);
router.get("/site/:siteId/category/:category", jwtMiddleware.verifyToken, notificationController.getNotificationBySiteCategory);

router.post("/", jwtMiddleware.verifyToken, notificationController.createNotificationTask);
router.delete("/:id", jwtMiddleware.verifyToken, notificationController.deleteNotification);

module.exports = router;
