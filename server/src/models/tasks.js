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

module.exports.createTaskQueueModel = async function (
  p_user_notification_array_of_id,
  p_site_id,
  p_type_name,
  p_content,
  p_category_type,
  task_id,
  status_id) {
  return prisma.$transaction(async (tx) => {
    // Create a notification row
    const [{ array_of_user_record }] = await tx.$executeRaw`
    SELECT create_notification(${p_user_notification_array_of_id}, ${p_site_id}, ${p_type_name}, ${p_content},${p_category_type});
  `;

    console.log("Notification records array:", array_of_user_record);

    // Create a task queue row
    await tx.$executeRaw`
    CALL create_task_queue(${task_id}, ${array_of_user_record} ${status_id});
  `;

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

module.exports.createTaskModel = async function (tableName, payloadContent, priorityStatus, taskByUser) {
  try {
    const result = await prisma.um_task.create({
      data: {
        table_name: tableName,
        payload_message: payloadContent,
        priority: priorityStatus,
        task_by_user: taskByUser,
        created_at: new Date(),
      },
    });

    console.log("Task Queue created", result);

    // Return the newly created task ID
    return result.id;
  } finally {
    prisma.$disconnect();
  }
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
