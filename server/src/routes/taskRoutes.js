const express = require("express");
// const notificationController = require("../controllers/notificationController");
const taskController = require("../controllers/taskController");

const router = express.Router();

router.get("/t", taskController.getAllTasks);
router.get("/p", taskController.getTaskLength);
router.delete("/t", taskController.deleteTask);
router.get("/t/i", taskController.getTaskById);
router.get("/t/s", taskController.getSitesForUser);

router.get("/q/i", taskController.getQueueByTaskId);
router.get("/q/i/f", taskController.getQueueByTaskIdAndFilter);

// router.post("/", taskController.createTask);

module.exports = router;
