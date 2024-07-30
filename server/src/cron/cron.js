const prisma = require("../models/prisma");
const { updateTaskQueue } = require("../models/tasks");

const NotificationController = require("../controllers/notificationController");
const MailController = require("../controllers/mailController");

async function queryTasks() {
  try {
    const QueryLimit = 100;

    // Fetching the status_id of "Pending", "Processing" and "Completed" status
    let pendingStatus = await prisma.um_status.findFirst({
      where: { status_name: "Pending" },
    });
    let processingStatus = await prisma.um_status.findFirst({
      where: { status_name: "Processing" },
    });
    let completedStatus = await prisma.um_status.findFirst({
      where: { status_name: "Completed" },
    });
    let failedStatus = await prisma.um_status.findFirst({
      where: { status_name: "Failed" },
    });

    // Check if the statuses exist, create them if not, and refetch
    if (!pendingStatus || !processingStatus || !completedStatus || !failedStatus) {
      if (!pendingStatus) {
        await prisma.um_status.create({
          data: { status_name: "Pending" },
        });
      }
      if (!processingStatus) {
        await prisma.um_status.create({
          data: { status_name: "Processing" },
        });
      }
      if (!completedStatus) {
        await prisma.um_status.create({
          data: { status_name: "Completed" },
        });
      }
      if (!failedStatus) {
        await prisma.um_status.create({
          data: { status_name: "Failed" },
        });
      }

      // Refetch the statuses after creation
      pendingStatus = await prisma.um_status.findFirst({
        where: { status_name: "Pending" },
      });
      processingStatus = await prisma.um_status.findFirst({
        where: { status_name: "Processing" },
      });
      completedStatus = await prisma.um_status.findFirst({
        where: { status_name: "Completed" },
      });
      failedStatus = await prisma.um_status.findFirst({
        where: { status_name: "Failed" },
      });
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
      let taskCount = tasks.length;

      await Promise.all(
        tasks.map(async (task) => {
          // Call the function or endpoint to process the task
          await processTask(task, completedStatus.status_id, failedStatus.status_id);
          // Update the task status to "Processing"
          await updateTaskQueue(task.task_queue_id);
        })
      );

      return taskCount;
    }

    return 0;
  } catch (error) {
    console.error(error);
  } finally {
    prisma.$disconnect();
  }
}

async function processTask(task, completedStatus, failedStatus) {
  try {
    if (!task) {
      console.error("Task not found");
      return;
    }

    const { task_id, record_id, user_id, um_task } = task;
    const { table_name, pk_name, payload_msg, task_by_user } = um_task;

    // Check if payload_msg is defined

    if (payload_msg.task === "sendInvite") {
      // Send invite email
      // console.log(`Processing task ${task_queue_id} with task_id ${task_id}`);
      const { contact, msg } = payload_msg;

      if (contact && contact[record_id]) {
        const site = await prisma.um_site.findFirst({ where: { site_id: contact[record_id].site_id } }).then((site) => site.site_name);

        await MailController.sendInvite(contact[record_id].email, {
          fname: contact[record_id].firstName,
          site: site,
          url: msg,
        });
      } else {
        console.error(`Contact not found for record_id ${record_id} in task ${task_id}`);
      }
    } else if (payload_msg.task === "sendVerification") {
      const { email, siteId, code, firstName } = payload_msg;
      const site = await prisma.um_site.findFirst({ where: { site_id: siteId } }).then((site) => site.site_name);

      // Send verification email
      await MailController.sendVerification(email, { fname: firstName, site: site, code: code }, (error, info) => {
        if (error) {
          console.error(error);
        } else {
          console.log("Email sent: " + info.response);
        }
      });
    } else if (payload_msg.task === "sendNotification") {
      await NotificationController.createNotification(
        task_by_user,
        payload_msg.user_id,
        payload_msg.site_id,
        payload_msg.type_name,
        payload_msg.content,
        payload_msg.category_name
      );
    } else if (payload_msg.task === "sendResetPassword") {
      const email = await prisma.um_user.findFirst({ where: { user_id: payload_msg.user_id }, select: { email: true } });
      await MailController.sendResetPassword(email.email, { url: payload_msg.msg });
    } else {
      console.log(`Unknown task ${payload_msg.task} for task_id ${task_id}`);
      return;
    }

    // Update the task status to "Completed"
    await updateTaskQueue(task.task_queue_id, completedStatus);
  } catch (error) {
    await updateTaskQueue(task.task_queue_id, failedStatus);
  }
}

module.exports.cronjob = async function (num_of_jobs) {
  console.log("\n--------------------------------------");
  console.log(`Executing ${num_of_jobs} cron jobs`);
  for (let i = 0; i < num_of_jobs; i++) {
    const startTimeStamp = new Date().getTime();
    await queryTasks().then((result) => {
      console.log(`Cron job ${i + 1} executed. Time taken: ${(new Date().getTime() - startTimeStamp) / 1000} seconds for ${result} tasks`);
    });
  }
  console.log("--------------------------------------");
};
