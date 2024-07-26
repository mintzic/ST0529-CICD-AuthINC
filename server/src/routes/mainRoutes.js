const express = require("express");
const router = express.Router();
const notificationRoutes = require("./notificationRoutes");
const mailRoutes = require("./mailRoutes");
const taskRoutes = require("./taskRoutes");

router.use("/notifications", notificationRoutes);
router.use("/mail", mailRoutes);
router.use("/task", taskRoutes);

module.exports = router;
