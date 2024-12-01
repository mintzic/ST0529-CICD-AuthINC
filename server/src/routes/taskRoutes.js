const express = require('express');
// const notificationController = require("../controllers/notificationController");
const taskController = require('../controllers/taskController');
const roleController = require('../controllers/roleController');
const jwtMiddleware = require('../middleware/jwtMiddleware');
const logRestMiddleware = require('../middleware/logRestMiddleware');

const router = express.Router();

router.use(logRestMiddleware);

router.get('/t', jwtMiddleware.verifyToken, roleController.checkSuperAdmin, taskController.getAllTasks);
// router.get("/p", taskController.getTaskLength);
// router.get("/t/p", taskController.getTaskPages);
// router.delete("/t", taskController.deleteTask);
// router.get("/t/i", taskController.getTaskById);
// router.get("/t/s", taskController.getSitesForUser);

router.get('/q/i', taskController.getQueueByTaskId);
// router.get("/q/i/f", taskController.getQueueByTaskIdAndFilter);

// router.get("/q/statuses", taskController.getStatusOptions);
module.exports = router;
