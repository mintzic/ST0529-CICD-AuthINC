const express = require("express");
// const notificationController = require("../controllers/notificationController");
const taskController = require("../controllers/taskController");

const router = express.Router();

router.get("/", taskController.getAllTasks);
router.get("/:id", taskController.getTaskById);
router.delete("/:id", taskController.deleteTask);

router.get("/q", taskController.getAllQueue);
router.get("/:id", taskController.getQueueById);
router.delete("/:id", taskController.deleteQueue);

// router.post("/", taskController.createTask);

module.exports = router;
