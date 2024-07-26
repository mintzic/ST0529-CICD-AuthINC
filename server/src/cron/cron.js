const prisma = require("../models/prisma");
const { updateTaskQueue } = require("../models/tasks");

const TaskModel = require("../models/tasks");
const NotificationModel = require("../models/notification");

async function queryTasks() {
  try {
    const QueryLimit = 100;

    // Fetching the status_id of "PENDING" and "COMPLETED" status
    const pendingStatus = await prisma.um_status.findUnique({ where: { status_type: "PENDING" } });
    const completedStatus = await prisma.um_status.findUnique({ where: { status_type: "COMPLETED" } });

    if (!pendingStatus || !completedStatus) {
      return; // if the status is not found, exit the function
    }

    // Fetching the task with status_id of "PENDING" and order by PriorityStatus in descending order
    const tasks = await prisma.um_task_queue.findMany({
      where: { status_id: pendingStatus.status_id },
      orderBy: {
        um_task: { priority: "desc" },
      },
      include: {
        um_task: true,
      },
      take: QueryLimit,
    });

    await Promise.all(
      tasks.map(async (task) => {
        // Call the function or endpoint to process the task
        await processTask(task);
        // Update the task status to "COMPLETED" after processing
        await updateTaskQueue(task.task_id, { status_id: completedStatus.status_id });
      })
    );
  } catch (error) {
    console.error(error);
  } finally {
    prisma.$disconnect();
  }
}

async function processTask(task) {
  try {
    const { table_name, pk_name, payload_msg } = task;
  } catch (error) {
    console.log(error);
  }
}

module.exports.cronjob = async function (num_of_jobs) {
  for (let i = 0; i < num_of_jobs; i++) {
    await queryTasks();
  }
};
