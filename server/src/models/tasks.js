const prisma = require("./prisma");

module.exports.createTaskModel = async function (tableName, pkName, payloadMsg, priorityStatus, taskByUser, siteId) {
  try {
    const result = await prisma.$transaction(async (tx) => {
      await tx.$executeRaw`
        CALL create_task(
          ${tableName}::VARCHAR,
          ${pkName}::VARCHAR,
          ${payloadMsg}::JSONB,
          ${priorityStatus}::VARCHAR,
          ${taskByUser}::INT,
          ${siteId}::INT
        )
      `;
    });

    return { success: true };
  } catch (error) {
    throw error;
  }
};

module.exports.getAllTaskQueueByTaskId = async function (cursor, take, taskId) {
  try {
    const taskQueues = await prisma.um_task_queue.findMany({
      where: { task_id: taskId },
      cursor: cursor ? { task_queue_id: cursor } : undefined,
      take: take || 10,
      skip: cursor ? 1 : 0,
      orderBy: {
        task_queue_id: "desc",
      },
    });
    return taskQueues;
  } catch (error) {
    throw error;
  } finally {
    await prisma.$disconnect();
  }
};

module.exports.deleteTaskQueue = async function (taskQueueId) {
  return prisma.um_task_queue
    .delete({
      where: { task_queue_id: taskQueueId },
    })
    .catch(function (error) {
      throw error;
    })
    .finally(() => {
      prisma.$disconnect();
    });
};

module.exports.getAllTasks = async function (cursor, take) {
  try {
    const tasks = await prisma.um_task.findMany({
      cursor: cursor ? { task_queue_id: cursor } : undefined,
      take: take || 10,
      skip: cursor ? 1 : 0,
      orderBy: {
        task_queue_id: "desc",
      },
    });
    return tasks;
  } catch (error) {
    throw error;
  } finally {
    await prisma.$disconnect();
  }
};

module.exports.getTaskById = async function (taskId) {
  return prisma.um_task
    .findUnique({
      where: { task_id: taskId },
    })
    .catch(function (error) {
      throw error;
    })
    .finally(() => {
      prisma.$disconnect();
    });
};

module.exports.deleteTask = async function (taskId) {
  return prisma.um_task
    .delete({
      where: { task_id: taskId },
    })
    .catch(function (error) {
      throw error;
    })
    .finally(() => {
      prisma.$disconnect();
    });
};

module.exports.updateTaskQueue = async function (taskQueueId, statusId) {
  return prisma.um_task_queue
    .update({
      where: { task_queue_id: taskQueueId },
      data: { status_id: statusId },
    })
    .catch(function (error) {
      throw error;
    })
    .finally(() => {
      prisma.$disconnect();
    });
};
