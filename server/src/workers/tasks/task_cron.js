const prisma = require('../../models/prisma');
const { updateTaskQueue } = require('../../models/tasks');

const tasks = {
  sendInvite: require('./taskfiles/inviteTask'),
  sendVerification: require('./taskfiles/verificationTask'),
  sendResetPassword: require('./taskfiles/resetPasswdTask'),
  sendNotification: require('./taskfiles/notificationTask'),
  sendAlert: require('./taskfiles/sendAlertTask'),
  sendEmail: require('./taskfiles/sendEmailTask'),
  sendRecovery: require('./taskfiles/recoveryEmailTask'),
  sendCustomTask: require('./taskfiles/sendCustomTask'),
};

async function queryTasks(jobId) {
  try {
    const QueryLimit = 25; // Reduced from 100 to split work between parallel jobs

    // Fetching the status_id of "Pending", "Processing" and "Completed" status
    let [pendingStatus, processingStatus, completedStatus, failedStatus] = await Promise.all([
      prisma.um_status.findFirst({ where: { status_name: 'Pending' } }),
      prisma.um_status.findFirst({ where: { status_name: 'Processing' } }),
      prisma.um_status.findFirst({ where: { status_name: 'Completed' } }),
      prisma.um_status.findFirst({ where: { status_name: 'Failed' } }),
    ]);

    // Check if the statuses exist, create them if not, and refetch
    if (!pendingStatus || !processingStatus || !completedStatus || !failedStatus) {
      if (!pendingStatus) {
        await prisma.um_status.create({ data: { status_name: 'Pending' } });
      }
      if (!processingStatus) {
        await prisma.um_status.create({ data: { status_name: 'Processing' } });
      }
      if (!completedStatus) {
        await prisma.um_status.create({ data: { status_name: 'Completed' } });
      }
      if (!failedStatus) {
        await prisma.um_status.create({ data: { status_name: 'Failed' } });
      }

      [pendingStatus, processingStatus, completedStatus, failedStatus] = await Promise.all([
        prisma.um_status.findFirst({ where: { status_name: 'Pending' } }),
        prisma.um_status.findFirst({ where: { status_name: 'Processing' } }),
        prisma.um_status.findFirst({ where: { status_name: 'Completed' } }),
        prisma.um_status.findFirst({ where: { status_name: 'Failed' } }),
      ]);
    }

    // Skip different tasks for different job instances to avoid processing the same tasks
    const tasks = await prisma.um_task_queue.findMany({
      where: { status_id: pendingStatus.status_id },
      orderBy: {
        um_task: { priority: 'desc' },
      },
      include: {
        um_task: true,
      },
      take: QueryLimit,
      skip: QueryLimit * (jobId - 1), // Each job processes different tasks
    });

    if (tasks.length) {
      await Promise.all(
        tasks.map(async (task) => {
          try {
            // Update the task status to "Processing"
            await updateTaskQueue(task.task_queue_id, processingStatus.status_id);

            // Execute the task
            await executeTask(task, completedStatus.status_id, failedStatus.status_id);
          } catch (error) {
            console.error(`Job ${jobId} - Error processing task ${task.task_queue_id}:`, error);
            await updateTaskQueue(task.task_queue_id, failedStatus.status_id);
          }
        })
      );

      return { jobId, tasksProcessed: tasks.length };
    }

    return { jobId, tasksProcessed: 0 };
  } catch (error) {
    console.error(`Job ${jobId} - Error:`, error);
    return { jobId, tasksProcessed: 0, error: error.message };
  } finally {
    await prisma.$disconnect();
  }
}

async function executeTask(task, completedStatus, failedStatus) {
  try {
    if (!task) {
      throw new Error('Task not found');
    }

    const taskName = task.um_task.task_name;
    const taskHandler = tasks[taskName];

    if (!taskHandler) {
      throw new Error(`Unknown task ${taskName} for task_id ${task.task_queue_id}`);
    }

    const taskFunctionMap = {
      sendInvite: 'inviteTask',
      sendVerification: 'verifyTask',
      sendResetPassword: 'resetPasswdTask',
      sendNotification: 'notificationTask',
      sendAlert: 'sendAlertTask',
      sendEmail: 'sendEmailTask',
      sendRecovery: 'recoveryEmailTask',
      sendCustomTask: 'sendCustomTask',
    };

    const functionName = taskFunctionMap[taskName];
    if (!functionName || !taskHandler[functionName]) {
      throw new Error(`Handler function not found for task ${taskName}`);
    }

    // Execute the specific task
    await taskHandler[functionName](task);

    // Update the task status to "Completed"
    await updateTaskQueue(task.task_queue_id, completedStatus);
  } catch (error) {
    console.error(`Error executing task ${task.um_task.task_name}:`, error);
    await updateTaskQueue(task.task_queue_id, failedStatus);
    throw error;
  }
}

module.exports.cronjob = async function (num_of_jobs) {
  const startTime = new Date().getTime();

  try {
    const jobPromises = Array.from({ length: num_of_jobs }, (_, index) => queryTasks(index + 1));

    // Execute all jobs in parallel and wait for results
    const results = await Promise.all(jobPromises);

    // Calculate total tasks processed
    const totalTasksProcessed = results.reduce((sum, result) => sum + result.tasksProcessed, 0);

    if (totalTasksProcessed > 0) {
      const timeElapsed = (new Date().getTime() - startTime) / 1000;
      console.log(`Parallel cron jobs completed at ${new Date().toISOString()}:`);
      console.log(`- Total tasks processed: ${totalTasksProcessed}`);
      console.log(`- Time taken: ${timeElapsed.toFixed(2)} seconds`);
      results.forEach((result) => {
        console.log(
          `- Job ${result.jobId}: ${result.tasksProcessed} tasks processed${result.error ? ` (Error: ${result.error})` : ''}`
        );
      });
    }

    return totalTasksProcessed;
  } catch (error) {
    console.error('Error in parallel cronjob execution:', error);
    throw error;
  }
};
