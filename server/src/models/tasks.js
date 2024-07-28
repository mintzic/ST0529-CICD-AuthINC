const prisma = require("./prisma");

module.exports.createTaskQueueModel = async function (array_of_user_record_id, task_id, status_id) {
  try {
    // Convert JavaScript 2D array to PostgreSQL array syntax
    const pgArray = `{${array_of_user_record_id.map((row) => `{${row.join(",")}}`).join(",")}}`;

    const result = await prisma.$queryRaw`
      CALL create_task_queue(${task_id}, ${pgArray}::INT[][], ${status_id});
    `;

    console.log("Task queue created", result);
    return result;
  } catch (error) {
    console.error(error);
  } finally {
    prisma.$disconnect();
  }
};

module.exports.createTaskModel = async function (tableName, pkName, payloadMsg, priorityStatus, taskByUser, siteId, userId) {
  try {
    const result = await prisma.$transaction(async (tx) => {
      const response = await tx.$queryRaw`
        CALL create_task(${tableName}, ${pkName}, ${payloadMsg}, ${priorityStatus}, ${taskByUser}, ${siteId}, ${userId}, @p_task_id);
        SELECT @p_task_id AS task_id;
      `;

      return response[1][0].task_id;
    });
    return result;
  } catch (error) {
    throw error;
  } finally {
    await prisma.$disconnect();
  }
};

module.exports.getStatusId = async function (statusName) {
  try {
    const result = await prisma.um_status.findFirst({
      where: { status_name: statusName },
    });

    return result.status_id;
  } catch (error) {
    throw error;
  } finally {
    prisma.$disconnect();
  }
};

module.exports.getAllTaskQueue = async function () {
  return prisma.um_task_queue
    .findMany()
    .catch(function (error) {
      throw error;
    })
    .finally(() => {
      prisma.$disconnect();
    });
};

module.exports.getTaskQueueById = async function (taskQueueId) {
  return prisma.um_task_queue
    .findUnique({
      where: { task_queue_id: taskQueueId },
    })
    .catch(function (error) {
      throw error;
    })
    .finally(() => {
      prisma.$disconnect();
    });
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

module.exports.getAllTasks = async function () {
  return prisma.um_task
    .findMany()
    .catch(function (error) {
      throw error;
    })
    .finally(() => {
      prisma.$disconnect();
    });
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
