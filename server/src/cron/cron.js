const prisma = require("../models/prisma");
const { updateTaskQueue } = require("../models/tasks");

const NotificationController = require("../controllers/notificationController");
const MailController = require("../controllers/mailController");

async function queryTasks() {
  try {
    const QueryLimit = 100;

    // Fetching the status_id of "Pending" and "Completed" status
    const pendingStatus = await prisma.um_status.findFirst({
      where: { status_name: "Pending" },
    });
    const completedStatus = await prisma.um_status.findFirst({
      where: { status_name: "Completed" },
    });

    // Check if the statuses exist, create them if not, and refetch
    if (!pendingStatus || !completedStatus) {
      if (!pendingStatus) {
        await prisma.um_status.create({
          data: { status_name: "Pending" },
        });
      }
      if (!completedStatus) {
        await prisma.um_status.create({
          data: { status_name: "Completed" },
        });
      }

      // Refetch the statuses after creation
      pendingStatus = await prisma.um_status.findFirst({
        where: { status_name: "Pending" },
      });
      completedStatus = await prisma.um_status.findFirst({
        where: { status_name: "Completed" },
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

    if (!tasks.length) {
      console.log("No tasks to process\n");
      return;
    }

    // Fetching the task_queue with status_id of "Pending" and order by PriorityStatus in descending order

    await Promise.all(
      tasks.map(async (task) => {
        // Call the function or endpoint to process the task
        await processTask(task, pendingStatus.status_id);
        // Update the task status to "Completed" after processing
        await updateTaskQueue(task.task_queue_id, { status_id: completedStatus.status_id });
      })
    );
  } catch (error) {
    console.error(error);
  } finally {
    prisma.$disconnect();
  }
}

async function processTask(task, pendingStatus) {
  try {
    const { table_name, pk_name, payload_msg, user_id, record_id, task_by_user, currentSiteId } = task;

    if (payload_msg.task === "sendInvite") {
      // Send invites to multiple email
      const { contact, msg } = payload_msg;
      await MailController.sendInvite(contact[record_id].Email, {
        fname: contact[record_id]["First Name"],
        lname: contact[record_id]["Last Name"],
        url: payload_msg.msg,
      });
    } else if (payload_msg.task === "sendVerification") {
      // Send verification email
      const req = await prisma[table_name].findFirst({ where: { [pk_name]: record_id } });
      const email = await prisma.um_user.findFirst({ where: { user_id: req.user_id }, select: { email: true } });
      await MailController.sendVerification(email.email, { code: req.code });
    } else if (payload_msg.task === "sendNotification") {
      await NotificationController.createNotification(
        user_id,
        task_by_user,
        currentSiteId,
        payload_msg.type_name,
        payload_msg.content,
        payload_msg.category_name
      );
    } else if (payload_msg.task === "sendResetPassword") {
      const email = await prisma.um_user.findFirst({ where: { user_id: user_id }, select: { email: true } });
      await MailController.sendResetPassword(email.email, { url: payload_msg.msg });
    }
  } catch (error) {
    await updateTaskQueue(task.task_queue_id, { status_id: pendingStatus });
    console.log(error);
  }
}

module.exports.cronjob = async function (num_of_jobs) {
  for (let i = 0; i < num_of_jobs; i++) {
    await queryTasks();
    console.log(`Cron job ${i + 1} executed`);
  }
};
