const prisma = require("./prisma");

module.exports.createTaskModel = async function (
  task_name,
  table_name,
  pk_name,
  payload,
  priority,
  task_by_user,
  site_id
) {
  try {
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

module.exports.getAllTaskQueueByTaskId = async function (
  task_id,
  cursor,
  take = 10,
  statusFilter = ""
) {
  try {
    let whereClause = { task_id: task_id };
    console.log("statusFilter:", statusFilter);
    // Add status filter if provided
    if (statusFilter) {
      whereClause.um_status = {
        status_name: statusFilter,
      };
    }

    const taskQueues = await prisma.um_task_queue.findMany({
      where: whereClause,
      cursor: cursor ? { task_queue_id: cursor } : undefined,
      take: take || 10,
      skip: cursor ? 1 : 0,
      orderBy: {
        task_queue_id: "desc",
      },
      include: {
        um_status: {
          select: {
            status_id: true,
            status_name: true,
          },
        },
        um_user: {
          select: {
            email: true,
          },
        },
      },
    });
    console.log("taskQueues:", taskQueues);
    const processedTaskQueues = taskQueues.map((queue) => {
      let email = null;
      if (queue.payload && queue.payload.data && queue.payload.data[0]) {
        const data = queue.payload.data[0];
        if (typeof data === "string") {
          email = data;
        } else if (typeof data === "object" && data !== null) {
          email = data.email || null;
        }
      }

      if (email === null && queue.um_user) {
        email = queue.um_user.email;
      }
      return {
        ...queue,
        extracted_email: email,
        status: queue.um_status.status_name,
        status_id: queue.um_status.status_id,
      };
    });
    const newCursor =
      processedTaskQueues.length > 1
        ? processedTaskQueues[processedTaskQueues.length - 2].task_queue_id
        : null;

    return {
      taskQueues: processedTaskQueues,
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

module.exports.getAllTaskQueueByTaskIdAndFilter = async function (
  task_id,
  filter,
  cursor,
  take = 10
) {
  try {
    const taskQueues = await prisma.um_task_queue.findMany({
      where: {
        task_id: task_id,
        status_id: prisma.um_status
          .findFirst({
            where: { status_name: filter },
            select: { status_id: true },
          })
          .then((status) => status.status_id),
      },
      cursor: cursor ? { task_queue_id: cursor } : undefined,
      take: take || 10,
      skip: cursor ? 1 : 0,
      orderBy: {
        task_queue_id: "desc",
      },
    });

    const newCursor =
      taskQueues.length > 0
        ? taskQueues[taskQueues.length - 1].task_queue_id
        : null;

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

module.exports.getTasksForPage = async function (
  page,
  take = 10,
  priority,
  date,
  sortBy,
  sortOrder,
  status
) {
  try {
    let where = {};
    if (priority) {
      where.priority = priority;
    }
    if (date) {
      const parsedDate = new Date(date + "T00:00:00Z");
      const startDate = new Date(parsedDate);
      const endDate = new Date(startDate);
      endDate.setUTCDate(endDate.getUTCDate() + 1);
      where.created_at = {
        gte: startDate,
        lt: endDate,
      };
    }
    if (status) {
      where.um_task_queue = {
        some: {
          um_status: {
            status_name: status,
          },
        },
      };
    }

    const skip = (page - 1) * take;

    const tasks = await prisma.um_task.findMany({
      where,
      skip,
      take,
      include: {
        um_task_queue: {
          select: {
            um_status: {
              select: {
                status_name: true,
              },
            },
          },
        },
      },
      orderBy: {
        [sortBy]: sortOrder,
      },
    });

    const taskStatuses = tasks.map((task) => {
      const queueStatuses = task.um_task_queue.map(
        (queue) => queue.um_status.status_name
      );

      if (queueStatuses.includes("Failed")) return "Failed";
      if (queueStatuses.includes("Processing")) return "Processing";
      if (queueStatuses.includes("Pending")) return "Pending";
      if (queueStatuses.every((status) => status === "Completed"))
        return "Completed";

      return "Unknown";
    });

    const totalCount = await prisma.um_task.count({ where });
    const totalPages = Math.ceil(totalCount / take);

    return {
      tasks,
      taskStatuses,
      totalPages,
      currentPage: page,
    };
  } catch (error) {
    console.error("Model: Error occurred:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
};

module.exports.getAllTasks = async function (
  cursor,
  take = 11,
  priority,
  date,
  sortBy,
  sortOrder,
  status
) {
  try {
    console.log("status:", status);
    let where = {};
    if (priority) {
      where.priority = priority;
    }
    if (date) {
      const parsedDate = new Date(date + "T00:00:00Z");
      const startDate = new Date(parsedDate);
      const endDate = new Date(startDate);
      endDate.setUTCDate(endDate.getUTCDate() + 1);
      where.created_at = {
        gte: startDate,
        lt: endDate,
      };
    }
    if (status) {
      where.um_task_queue = {
        some: {
          um_status: {
            status_name: status,
          },
        },
      };
    }

    const tasks = await prisma.um_task.findMany({
      where,
      cursor: cursor ? { task_id: parseInt(cursor) } : undefined,
      take,
      skip: cursor ? 1 : 0,
      include: {
        um_task_queue: {
          select: {
            um_status: {
              select: {
                status_name: true,
              },
            },
          },
        },
      },
      orderBy: {
        [sortBy]: sortOrder,
      },
    });

    const taskStatuses = tasks.map((task) => {
      const queueStatuses = task.um_task_queue.map(
        (queue) => queue.um_status.status_name
      );

      if (queueStatuses.includes("Failed")) return "Failed";
      if (queueStatuses.includes("Processing")) return "Processing";
      if (queueStatuses.includes("Pending")) return "Pending";
      if (queueStatuses.every((status) => status === "Completed"))
        return "Completed";

      return "Unknown";
    });

    const totalPages = Math.ceil((await prisma.um_task.count({ where })) / 10);

    const newCursor = tasks.length > 1 ? tasks[tasks.length - 2].task_id : null;
    return {
      tasks,
      cursor: newCursor,
      taskStatuses,
      totalPages
    };
  } catch (error) {
    console.error("Model: Error occurred:", error);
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
    await prisma.$executeRaw`
        CALL delete_task(
          ${task_id}::INT,
          ${user_id}::INT,
          ${site_id}::INT
        )`;

    return Promise.resolve("Task deleted successfully");
  } catch (error) {
    console.error("Error creating task:", error);
    return Promise.reject(error);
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
