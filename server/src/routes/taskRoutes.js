const express = require("express");
// const notificationController = require("../controllers/notificationController");
const taskController = require("../controllers/taskController");

const router = express.Router();

router.get("/t", taskController.getAllTasks);
router.delete("/t", taskController.deleteTask);
router.get("/t/i", taskController.getTaskById);

router.get("/q", taskController.getAllQueue);
router.delete("q", taskController.deleteQueue);
router.get("/q/i", taskController.getQueueByTaskId);

// router.post("/", taskController.createTask);

module.exports = router;
