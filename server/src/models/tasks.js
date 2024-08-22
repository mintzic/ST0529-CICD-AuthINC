const prisma = require("./prisma");
const { decryptData } = require("../utils/decryptData");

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
    console.log("PRISMA ERROR CHECKING");
        console.log("Received: ", task_name, table_name, pk_name, payload, priority, task_by_user, site_id);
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
    const processedTaskQueues = await Promise.all(taskQueues.map(async (queue) => {
      console.log("queue:", queue);
      let email = null;
      let siteId = null;
      if (queue.payload && queue.payload[0]) {
        const data = await decryptData(queue.payload[0], process.env.SECRET_KEY);
        siteId = data.siteId || null;
        console.log("data:", data);
        if (typeof data === "string") {
          email = data;
        } else if (typeof data === "object" && data !== null) {
          if(data.data){
            email = data.data[0];
          } else{
            email = data.email || null;
          }
        }
      }

      if (email === null && queue.um_user) {
        email = queue.um_user.email;
      }

      console.log("email:", email);
      console.log("queue.um_status:", queue.um_status.status_id);
      console.log("queue.um_status.status_name:", queue.um_status.status_name);
      return {
        ...queue,
        site_id: siteId,
        extracted_email: email,
        status: queue.um_status.status_name,
        status_id: queue.um_status.status_id,
      };
    }));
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
  cursor,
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

    let cursorObj = undefined;
    if (cursor) {
      const [cursorId, cursorValue] = cursor.split('_');
      cursorObj = {
        task_id: parseInt(cursorId),
        [sortBy]: sortBy === 'created_at' ? new Date(cursorValue) : cursorValue
      };
    }

    const totalCount = await prisma.um_task.count({ where });
    console.log("Total task count:", totalCount);

    // Count tasks before the current cursor
    let tasksBeforeCursor = 0;
    if (cursorObj) {
      tasksBeforeCursor = await prisma.um_task.count({
        where: {
          ...where,
          OR: [
            { [sortBy]: { [sortOrder === 'asc' ? 'lt' : 'gt']: cursorObj[sortBy] } },
            {
              [sortBy]: cursorObj[sortBy],
              task_id: { [sortOrder === 'asc' ? 'lt' : 'gt']: cursorObj.task_id }
            }
          ]
        }
      });
    }

    const tasks = await prisma.um_task.findMany({
      where: {
        ...where,
        ...(cursorObj ? {
          OR: [
            { [sortBy]: { [sortOrder === 'asc' ? 'gt' : 'lt']: cursorObj[sortBy] } },
            {
              [sortBy]: cursorObj[sortBy],
              task_id: { [sortOrder === 'asc' ? 'gt' : 'lt']: cursorObj.task_id }
            }
          ]
        } : {})
      },
      take: take + 1, // Take one extra to determine if there are more pages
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
      orderBy: [
        { [sortBy]: sortOrder },
        { task_id: sortOrder }
      ],
    });

    console.log("Fetched tasks count:", tasks.length);

    const hasNextPage = tasks.length > take;
    const paginatedTasks = hasNextPage ? tasks.slice(0, -1) : tasks;

    const taskStatuses = paginatedTasks.map((task) => {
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

    const totalPages = Math.ceil(totalCount / take);
    console.log("Calculated total pages:", totalPages);

    const newCursor = paginatedTasks.length > 0 
      ? `${paginatedTasks[paginatedTasks.length - 1].task_id}_${sortBy === 'created_at' 
          ? paginatedTasks[paginatedTasks.length - 1][sortBy].toISOString() 
          : paginatedTasks[paginatedTasks.length - 1][sortBy]}`
      : null;

    const currentPage = Math.floor(tasksBeforeCursor / take) + 1;

    return {
      tasks: paginatedTasks,
      cursor: newCursor,
      taskStatuses,
      totalPages,
      hasNextPage,
      totalCount,
      currentPage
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

    let cursorObj = undefined;
    if (cursor) {
      const [cursorId, cursorValue] = cursor.split('_');
      cursorObj = {
        task_id: parseInt(cursorId),
        [sortBy]: sortBy === 'created_at' ? new Date(cursorValue) : cursorValue
      };
    }

    const totalCount = await prisma.um_task.count({ where });
    console.log("Total task count:", totalCount);

    const tasks = await prisma.um_task.findMany({
      where: {
        ...where,
        ...(cursorObj ? {
          OR: [
            { [sortBy]: { [sortOrder === 'asc' ? 'gt' : 'lt']: cursorObj[sortBy] } },
            {
              [sortBy]: cursorObj[sortBy],
              task_id: { [sortOrder === 'asc' ? 'gt' : 'lt']: cursorObj.task_id }
            }
          ]
        } : {})
      },
      take: take + 1, // Take one extra to determine if there are more pages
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
      orderBy: [
        { [sortBy]: sortOrder },
        { task_id: sortOrder }
      ],
    });

    console.log("Fetched tasks count:", tasks.length);

    const hasNextPage = tasks.length > take;
    const paginatedTasks = hasNextPage ? tasks.slice(0, -1) : tasks;

    const taskStatuses = paginatedTasks.map((task) => {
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

    const totalPages = Math.ceil(totalCount / take);
    console.log("Calculated total pages:", totalPages);

    const newCursor = paginatedTasks.length > 0 
      ? `${paginatedTasks[paginatedTasks.length - 1].task_id}_${sortBy === 'created_at' 
          ? paginatedTasks[paginatedTasks.length - 1][sortBy].toISOString() 
          : paginatedTasks[paginatedTasks.length - 1][sortBy]}`
      : null;

    return {
      tasks: paginatedTasks,
      cursor: newCursor,
      taskStatuses,
      totalPages,
      hasNextPage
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
