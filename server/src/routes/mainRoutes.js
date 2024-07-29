const express = require("express");
const router = express.Router();

const notificationRoutes = require("./notificationRoutes");
const mailRoutes = require("./mailRoutes");
const taskRoutes = require("./taskRoutes");

router.use("/n", notificationRoutes);
router.use("/m", mailRoutes);
router.use("/t", taskRoutes);

module.exports = router;
