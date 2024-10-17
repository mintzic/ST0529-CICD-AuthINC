const prisma = require("../models/prisma");
const { updateTaskQueue } = require("../models/tasks");

const tasks = {
  sendInvite: require("./tasks/inviteTask"),
  sendVerification: require("./tasks/verificationTask"),
  sendResetPassword: require("./tasks/resetPasswdTask"),
  sendNotification: require("./tasks/notificationTask"),
  sendAlert: require("./tasks/sendAlertTask"),
  sendEmail: require("./tasks/sendEmailTask"),
};

async function queryTasks() {
  try {
    const QueryLimit = 100;

    // Fetching the status_id of "Pending", "Processing" and "Completed" status
    let [pendingStatus, processingStatus, completedStatus, failedStatus] = await Promise.all([
      prisma.um_status.findFirst({ where: { status_name: "Pending" } }),
      prisma.um_status.findFirst({ where: { status_name: "Processing" } }),
      prisma.um_status.findFirst({ where: { status_name: "Completed" } }),
      prisma.um_status.findFirst({ where: { status_name: "Failed" } }),
    ]);

    // Check if the statuses exist, create them if not, and refetch
    if (!pendingStatus || !processingStatus || !completedStatus || !failedStatus) {
      if (!pendingStatus) {
        await prisma.um_status.create({ data: { status_name: "Pending" } });
      }
      if (!processingStatus) {
        await prisma.um_status.create({ data: { status_name: "Processing" } });
      }
      if (!completedStatus) {
        await prisma.um_status.create({ data: { status_name: "Completed" } });
      }
      if (!failedStatus) {
        await prisma.um_status.create({ data: { status_name: "Failed" } });
      }

      // Refetch the statuses after creation
      const [newPendingStatus, newProcessingStatus, newCompletedStatus, newFailedStatus] = await Promise.all([
        prisma.um_status.findFirst({ where: { status_name: "Pending" } }),
        prisma.um_status.findFirst({ where: { status_name: "Processing" } }),
        prisma.um_status.findFirst({ where: { status_name: "Completed" } }),
        prisma.um_status.findFirst({ where: { status_name: "Failed" } }),
      ]);

      pendingStatus = newPendingStatus;
      processingStatus = newProcessingStatus;
      completedStatus = newCompletedStatus;
      failedStatus = newFailedStatus;
    }

    // Fetching the task with status_id of "Pending" and order by PriorityStatus in descending order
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

    if (tasks.length) {
      await Promise.all(
        tasks.map(async (task) => {
          // Update the task status to "Processing"
          await updateTaskQueue(task.task_queue_id, processingStatus.status_id);

          // Execute the task
          await executeTask(task, completedStatus.status_id, failedStatus.status_id);
        })
      );

      return tasks.length;
    }

    return 0;
  } catch (error) {
    console.error(error);
  } finally {
    prisma.$disconnect();
  }
}

async function executeTask(task, completedStatus, failedStatus) {
  try {
    if (!task) {
      console.error("Task not found");
      return;
    }

    const taskName = task.um_task.task_name;

    switch (taskName) {
      case "sendInvite":
        await tasks.sendInvite.inviteTask(task);
        break;
      case "sendVerification":
        await tasks.sendVerification.verifyTask(task);
        break;
      case "sendResetPassword":
        await tasks.sendResetPassword.resetPasswdTask(task);
        break;
      case "sendNotification":
        await tasks.sendNotification.notificationTask(task);
        break;
      case "sendAlert":
        await tasks.sendAlert.sendAlertTask(task);
        break;
      case "sendEmail":
        await tasks.sendEmail.sendEmailTask(task);
        break;
      default:
        console.log(`Unknown task ${taskName} for task_id ${task.task_queue_id}`);
        return;
    }

    // Update the task status to "Completed"
    await updateTaskQueue(task.task_queue_id, completedStatus);
  } catch (error) {
    console.error(`Error executing task ${task.um_task.task_name}:`, error);
    await updateTaskQueue(task.task_queue_id, failedStatus);
  }
}

module.exports.cronjob = async function (num_of_jobs) {
  // console.log("\n--------------------------------------");
  // console.log(`Executing ${num_of_jobs} cron jobs`);
  // for (let i = 0; i < num_of_jobs; i++) {
  //   const startTimeStamp = new Date().getTime();
  //   await queryTasks().then((result) => {
  //     console.log(
  //       `Cron job ${i + 1} executed. Time taken: ${
  //         (new Date().getTime() - startTimeStamp) / 1000
  //       } seconds for ${result} tasks`
  //     );
  //   });
  // }
  // console.log("--------------------------------------");
  await queryTasks().then((result) => {
    if (result > 0) {
      console.log(`Cron job executed. ${result} tasks completed at ${new Date().toISOString()}`);
    }
  });
};
