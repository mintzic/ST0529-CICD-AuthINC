const prisma = require("./prisma");

module.exports.createTaskModel = async function (task_name, table_name, pk_name, payload, priority, task_by_user, site_id) {
  try {
    // console.log("Starting transaction...");

    await prisma.$executeRaw`
        CALL create_task(
          ${task_name}::VARCHAR,
          ${table_name}::VARCHAR,
          ${pk_name}::VARCHAR,
          ${payload}::JSONB,
          ${priority}::VARCHAR,
          ${task_by_user}::INT,
          ${site_id}::INT
        )
      `;

    return Promise.resolve("Task created successfully");
  } catch (error) {
    console.error("Error creating task:", error);
    return Promise.reject(error);
  }
};

module.exports.getAllTaskQueueByTaskId = async function (task_id, cursor, take = 10) {
  try {
    const taskQueues = await prisma.um_task_queue.findMany({
      where: { task_id: task_id },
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

module.exports.getSitesForUser = async function (user_id) {
  try {
    const userPermissions = await prisma.um_user_site_role_permission.findMany({
      where: { user_id: user_id },
      select: { site_id: true },
    });

    const siteIds = userPermissions.map((up) => up.site_id);
  
    const sites = await prisma.um_site.findMany({
      where: { site_id: { in: siteIds } },
    });

    return sites;
  } catch (error) {
    throw error;
  } finally {
    await prisma.$disconnect();
  }
};

module.exports.getAllTaskQueueByTaskIdAndFilter = async function (task_id, filter, cursor, take = 10) {
  try {
    const taskQueues = await prisma.um_task_queue.findMany({
      where: {
        task_id: task_id,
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

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

module.exports.getAllTasks = async function (cursor, take = 10, priority, date, sortBy, sortOrder) {
  console.log('Model: Received parameters:');
  console.log(`cursor: ${cursor}, take: ${take}, priority: ${priority}, date: ${date}`);
  console.log(`sortBy: ${sortBy}, sortOrder: ${sortOrder}`);

  try {
    let where = {};
    if (priority) {
      where.priority = priority;
      console.log(`Model: Filtering by priority: ${priority}`);
    }
    if (date) {
      // Parse the date string into a Date object in UTC
      const parsedDate = new Date(date);
      console.log(`Model: Parsed date: ${parsedDate.toISOString()}`);

      // Create a date range for the entire day in UTC
      const startDate = new Date(Date.UTC(parsedDate.getUTCFullYear(), parsedDate.getUTCMonth(), parsedDate.getUTCDate()));
      const endDate = new Date(startDate);
      endDate.setUTCDate(endDate.getUTCDate() + 1);

      where.created_at = {
        gte: startDate,
        lt: endDate
      };
      console.log(`Model: Filtering by date range (UTC):`);
      console.log(`  Start: ${startDate.toISOString()}`);
      console.log(`  End: ${endDate.toISOString()}`);
    }

    console.log('Model: Prisma query parameters:', JSON.stringify({
      where,
      cursor: cursor ? { task_id: cursor } : undefined,
      take: take || 10,
      skip: cursor ? 1 : 0,
      orderBy: {
        [sortBy]: sortOrder,
      },
    }, null, 2));

    const tasks = await prisma.um_task.findMany({
      where,
      cursor: cursor ? { task_id: parseInt(cursor) } : undefined,
      take: take || 10,
      skip: cursor ? 1 : 0,
      orderBy: {
        [sortBy]: sortOrder,
      },
    });

    console.log(`Model: Retrieved ${tasks.length} tasks`);
    console.log('Model: Retrieved tasks created_at dates:');
    tasks.forEach((task, index) => {
      console.log(`  Task ${index + 1}: ${task.created_at.toISOString()}`);
    });

    const newCursor = tasks.length > 0 ? tasks[tasks.length - 1].task_id : null;
    console.log(`Model: New cursor: ${newCursor}`);

    return {
      tasks,
      cursor: newCursor,
    };
  } catch (error) {
    console.error('Model: Error occurred:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
};

    const tasks = await prisma.um_task.findMany({
      where,
      cursor: cursor ? { task_id: cursor } : undefined,
      take: take || 10,
      skip: cursor ? 1 : 0,
      orderBy: {
        [sortBy]: sortOrder,
      },
    });

    console.log(`Model: Retrieved ${tasks.length} tasks`);
    const newCursor = tasks.length > 0 ? tasks[tasks.length - 1].task_id : null;
    console.log(`Model: New cursor: ${newCursor}`);

    return {
      tasks,
      cursor: newCursor,
    };
  } catch (error) {
    console.error('Model: Error occurred:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
};

module.exports.getTaskById = async function (task_id) {
  try {
    const task = await prisma.um_task.findUnique({
      where: { task_id: task_id },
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

module.exports.deleteTask = async function (task_id, user_id, site_id) {
  try {
    const result = await prisma.$transaction(async (tx) => {
      await tx.$executeRaw`
        CALL delete_task(
          ${task_id}::INT,
          ${user_id}::INT,
          ${site_id ? `${site_id}::INT` : `NULL::INT`}
        )`;
    });

    return "Task deleted successfully";
  } catch (error) {
    console.error("Error deleting task:", error);
    throw error;
  }
};

module.exports.updateTaskQueue = async function (task_queue_id, status_id) {
  return prisma.um_task_queue
    .update({
      where: { task_queue_id: task_queue_id },
      data: { status_id: status_id, updated_at: new Date() },
    })
    .catch(function (error) {
      throw error;
    })
    .finally(() => {
      prisma.$disconnect();
    });
};

