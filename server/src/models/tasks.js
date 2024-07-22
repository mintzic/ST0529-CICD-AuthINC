const prisma = require("./prisma");

// module.exports.createTask = async function (tableName, payload, priority, taskByUser) {
//   return prisma.um_task
//     .create({
//       data: {
//         table_name: tableName,
//         payload: payload || {},
//         priority: priority || "Low",
//         task_by_user: taskByUser,
//       },
//     })
//     .then(function (result) {
//       console.log("Task created", result);
//     })
//     .catch(function (error) {
//       throw error;
//     })
//     .finally(() => {
//       prisma.$disconnect();
//     });
// };

module.exports.createTaskModel = async function (userId, siteId, typeId, categoryId, contentMessage, contentPayload, priorityStatus, taskByUser) {
  return prisma.$transaction(async () => {
    // Create a notification row
    const notification = await prisma.um_user_notification.create({
      data: {
        user_id: userId,
        site_id: siteId,
        type_id: typeId,
        category_id: categoryId,
        content: contentMessage,
      },
    });

    // Create a task row
    const task = await prisma.um_task.create({
      data: {
        table_name: 'UM_NOTIFICATION',
        payload: contentPayload,
        priority: priorityStatus,
        task_by_user: taskByUser,
        created_at: new Date(),
      },
    });

    // Create a task queue row
    await prisma.um_task_queue.create({
      data: {
        task_id: task.task_id,
        record_id: notification.notification_id,
        status_id: statusId,
        updated_at: new Date(),
      },
    });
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
