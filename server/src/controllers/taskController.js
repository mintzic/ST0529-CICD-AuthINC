const prisma = require("../models/prisma");
const model = require("../models/tasks");

/**
 * Query tasks from the task queue
 * Assuming the status of the task is PENDING or INACTIVE
 */
module.exports.queryTasks = async function () {
  try {
    const QueryLimit = 100;

    // Fetching the status_id of "PENDING" and "INACTIVE" status
    const pendingStatus = await prisma.um_status.findUnique({ where: { status_name: "PENDING" } });
    const inactiveStatus = await prisma.um_status.findUnique({ where: { status_name: "INACTIVE" } });

    if (!pendingStatus || !inactiveStatus) {
      return; // if the status is not found, exit the function
      throw new Error("Status not found");
    }

    // Fetching the task with status_id of "PENDING"
    const tasks = await prisma.um_task_queue.findMany({
      where: { status_id: pendingStatus.status_id },
      take: QueryLimit,
    });

    await Promise.all(
      tasks.map(async (task) => {
        // Call the function or endpoint to process the task

        // Update the task status to "INACTIVE" after processing
        await prisma.um_task_queue.update({
          where: { task_id: task.task_id },
          data: { status_id: inactiveStatus.status_id },
        });
      })
    );
  } catch (error) {
    console.error(error);
  } finally {
    prisma.$disconnect();
  }
};

/**
 * This is the middleware function to create a task
 */
module.exports.createTask = async function (req, res) {
  const { userId, siteId, typeId, categoryId, contentMessage, contentPayload, priorityStatus, taskByUser } = res.locals;

  return model
    .createTaskModel(userId, siteId, typeId, categoryId, contentMessage, contentPayload, priorityStatus, taskByUser)
    .then(function () {
      return res.sendStatus(200);
    })
    .catch(function (error) {
      return res.status(500).json({ error: error.message });
    });
};

/**
 * This is the middleware function to create a task queue
 */
module.exports.createTaskQueue = function (req, res) {
  const { taskId, recordId, statusId } = res.locals;

  return model
    .createTaskQueue(taskId, recordId, statusId)
    .then(function () {
      return res.sendStatus(200);
    })
    .catch(function (error) {
      return res.status(500).json({ error: error.message });
    });
};

/**
 * This is the middleware function to update a task queue
 */
module.exports.updateTaskQueue = function (req, res) {
  const { taskId, statusId } = res.locals;

  return model
    .updateTaskQueue(taskId, statusId)
    .then(function () {
      return res.sendStatus(200);
    })
    .catch(function (error) {
      return res.status(500).json({ error: error.message });
    });
};
