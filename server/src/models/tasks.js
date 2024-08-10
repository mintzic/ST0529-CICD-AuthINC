const prisma = require("./prisma");

module.exports.createTaskModel = async function (taskName, tableName, pkName, payload, priorityStatus, taskByUser, siteId) {
  try {
    // console.log("Starting transaction...");

    await prisma.$executeRaw`
        CALL create_task(
          ${taskName}::VARCHAR,
          ${tableName}::VARCHAR,
          ${pkName}::VARCHAR,
          ${payload}::JSONB,
          ${priorityStatus}::VARCHAR,
          ${taskByUser}::INT,
          ${siteId}::INT
        )
      `;

    return Promise.resolve("Task created successfully");
  } catch (error) {
    console.error("Error creating task:", error);
    return Promise.reject(error);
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

    const newCursor = taskQueues.length > 0 ? taskQueues[taskQueues.length - 1].task_queue_id : null;

    return {
      taskQueues,
      cursor: newCursor,
    };
  } catch (error) {
    throw error;
  } finally {
    await prisma.$disconnect();
  }
};

module.exports.getAllTaskQueueByTaskIdAndFilter = async function (cursor, take, taskId, filter) {
  try {
    const taskQueues = await prisma.um_task_queue.findMany({
      where: {
        task_id: taskId,
        status_id: prisma.um_status
          .findFirst({ where: { status_name: filter }, select: { status_id: true } })
          .then((status) => status.status_id),
      },
      cursor: cursor ? { task_queue_id: cursor } : undefined,
      take: take || 10,
      skip: cursor ? 1 : 0,
      orderBy: {
        task_queue_id: "desc",
      },
    });

    const newCursor = taskQueues.length > 0 ? taskQueues[taskQueues.length - 1].task_queue_id : null;

    return {
      taskQueues,
      cursor: newCursor,
    };
  } catch (error) {
    throw error;
  } finally {
    await prisma.$disconnect();
  }
};

module.exports.getTaskLength = async function () {
  try {
    const taskLength = await prisma.um_task.count();
    return taskLength;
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
      cursor: cursor ? { task_id: cursor } : undefined,
      take: take || 10,
      skip: cursor ? 1 : 0,
      orderBy: {
        task_id: "desc",
      },
    });

    const newCursor = tasks.length > 0 ? tasks[tasks.length - 2].task_id : null;

    return {
      tasks,
      cursor: newCursor,
    };
  } catch (error) {
    throw error;
  } finally {
    await prisma.$disconnect();
  }
};

module.exports.getTaskById = async function (taskId) {
  try {
    const task = await prisma.um_task.findUnique({
      where: { task_id: taskId },
      include: {
        um_task_queue: true,
      },
    });
    return task;
  } catch (error) {
    console.error("Error retrieving task:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
};

module.exports.deleteTask = async function (taskId, userId, siteId) {
  try {
    const result = await prisma.$transaction(async (tx) => {
      await tx.$executeRaw`
        CALL delete_task(
          ${taskId}::INT,
          ${userId}::INT,
          ${siteId ? `${siteId}::INT` : `NULL::INT`}
        )`;
    });

    return "Task deleted successfully";
  } catch (error) {
    console.error("Error deleting task:", error);
    throw error;
  }
};

module.exports.updateTaskQueue = async function (taskQueueId, statusId) {
  return prisma.um_task_queue
    .update({
      where: { task_queue_id: taskQueueId },
      data: { status_id: statusId, updated_at: new Date() },
    })
    .catch(function (error) {
      throw error;
    })
    .finally(() => {
      prisma.$disconnect();
    });
};
