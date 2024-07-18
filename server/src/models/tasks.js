const prisma = require("./prisma");

module.exports.createTask = async function (tableName, payload, priority, taskByUser) {
  return prisma.um_task
    .create({
      data: {
        table_name: tableName,
        payload: payload || {},
        priority: priority || "Low",
        task_by_user: taskByUser,
      },
    })
    .then(function (result) {
      console.log("Task created", result);
    })
    .catch(function (error) {
      throw error;
    })
    .finally(() => {
      prisma.$disconnect();
    });
};

module.exports.createTaskQueue = async function (taskId, recordId, statusId) {
  return prisma.um_task_queue
    .create({
      data: {
        task_id: taskId,
        record_id: recordId,
        status_id: statusId,
      },
    })
    .then(function (result) {
      console.log("Task Queue created", result);
    })
    .catch(function (error) {
      throw error;
    })
    .finally(() => {
      prisma.$disconnect();
    });
};

module.exports.updateTaskQueue = async function (taskId, statusId) {
  return prisma.um_task_queue
    .update({
      where: { task_id: taskId },
      data: { status_id: statusId },
    })
    .then(function (result) {
      console.log("Task Queue updated", result);
    })
    .catch(function (error) {
      throw error;
    })
    .finally(() => {
      prisma.$disconnect();
    });
};
