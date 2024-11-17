require('dotenv').config();
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function createManyTasks() {
  const taskNames = ["sendEmail", "sendInvite", "sendVerification", "sendResetPassword", "sendAlert", "sendNotify"];
  const priorities = ["High", "Medium", "Low"];
  
  const tasksArray = [];
  for (let i = 0; i < 100; i++) {
    tasksArray.push({
      table_name: "um_email", 
      pk_name: "user_id", 
      priority: priorities[Math.floor(Math.random() * priorities.length)], // Random priority
      task_by_user: 1, 
      created_at: new Date(),
      task_name: taskNames[Math.floor(Math.random() * taskNames.length)] // Random task name
    });
  }

  const tasks = await prisma.um_task.createMany({
    data: tasksArray, 
    skipDuplicates: true, // Prevent duplicate entries
  });

  console.log("Tasks added successfully", tasks);
}

  async function main() {
    try {

      // 6. Chat related (optional)      // Depends on users, sites, status
      await createManyTasks();   // Depends on chats, users

  
      console.log('All data seeded successfully');
    } catch (error) {
      console.error('Error in seeding:', error);
      throw error;
    }
  }
  
  main()
    .catch((e) => {
      console.error(e);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });