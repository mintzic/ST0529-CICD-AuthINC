require('dotenv').config();

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

let activeStatusId = 1;

async function addStatus() {
  const status = await prisma.um_status.createMany({
    data: [
      { status_name: "Active" },
      { status_name: "Inactive" },
      { status_name: "Pending" },
      { status_name: "Completed" },
      { status_name: "Processing" },
      { status_name: "Failed" },
    ],
    skipDuplicates: true,
  });

  activeStatusId = await prisma.um_status
    .findFirst({
      where: {
        status_name: "Active",
      },
    })
    .then((status) => status.status_id);

  console.log("Status added successfully", status);
}

async function addUsers() {
  const randomEmail = (count) => {
    const emailArr = [];

    for (let i = 0; i < count; i++) {
      const email = Math.random().toString(36).substring(2, 10) + "@gmail.com";
      emailArr.push({ email: email, status_id: activeStatusId });
    }

    return emailArr;
  };

  const users = await prisma.um_user.createMany({
    data: randomEmail(13),
    skipDuplicates: true,
  });

  console.log("Users added successfully", users);
}

async function createManySites() {
  const siteGenerator = (count) => {
    const siteArr = [];
    let siteCount = 1;
    let randomName = Math.random().toString(36).substring(2, 10);

    for (let i = 0; i < count; i++) {
      siteArr.push({
        site_name: `Site_${siteCount++}_${randomName}`,
        status_id: activeStatusId,
        site_api_key: Math.random().toString(36).substring(2, 10),
      });
    }

    return siteArr;
  };

  const sites = await prisma.um_site.createMany({
    data: siteGenerator(4),
    skipDuplicates: true,
  });

  console.log("Sites added successfully", sites);
}

async function createManyRoles() {
  const roles = await prisma.um_role.createMany({
    data: [
      { role_name: "User_SuperAdmin", role_type: "Site", role_description: "Super Administrator Role" },
      { role_name: "User_SiteOwner", role_type: "Site", role_description: "Owner Role" },
      { role_name: "User_SiteAdmin", role_type: "Site", role_description: "Administrator Role" },
      { role_name: "User_SiteManager", role_type: "Site", role_description: "Manager Role" },
      { role_name: "User_Standard", role_type: "Site", role_description: "Standard Role" },
    ],
    skipDuplicates: true,
  });

  console.log("Roles added successfully", roles);
}

async function createManyPermissions() {
  const permission = await prisma.um_permission.createMany({
    data: [
      { read_access: true, update_access: true, create_access: true, delete_access: true },
      { read_access: true, update_access: true, create_access: true, delete_access: true },
      { read_access: true, update_access: true, create_access: true, delete_access: true },
      { read_access: true, update_access: true, create_access: true, delete_access: false },
      { read_access: true, update_access: false, create_access: false, delete_access: false },
    ],
  });

  console.log("Permissions added successfully", permission);
}

async function createManyRolePermissions() {
  const rolePermission = await prisma.um_role_permission.createMany({
    data: [
      { role_id: 1, permission_id: 1 },
      { role_id: 2, permission_id: 2 },
      { role_id: 3, permission_id: 3 },
      { role_id: 4, permission_id: 4 },
      { role_id: 5, permission_id: 5 },
    ],
    skipDuplicates: true,
  });

  console.log("Role Permissions added successfully", rolePermission);
}

async function createManySiteRolePermissions() {
  const userSiteRolePermission = await prisma.um_user_site_role_permission.createMany({
    data: [
      { user_id: 1, site_id: 1, role_permission_id: 1 },
      { user_id: 1, site_id: 2, role_permission_id: 1 },
      { user_id: 1, site_id: 3, role_permission_id: 1 },
      { user_id: 1, site_id: 4, role_permission_id: 1 },
      { user_id: 2, site_id: 2, role_permission_id: 2 },
      { user_id: 3, site_id: 2, role_permission_id: 3 },
      { user_id: 4, site_id: 2, role_permission_id: 4 },
      { user_id: 5, site_id: 2, role_permission_id: 5 },
      { user_id: 6, site_id: 3, role_permission_id: 2 },
      { user_id: 7, site_id: 3, role_permission_id: 3 },
      { user_id: 8, site_id: 3, role_permission_id: 4 },
      { user_id: 9, site_id: 3, role_permission_id: 5 },
      { user_id: 10, site_id: 4, role_permission_id: 2 },
      { user_id: 11, site_id: 4, role_permission_id: 3 },
      { user_id: 12, site_id: 4, role_permission_id: 4 },
      { user_id: 13, site_id: 4, role_permission_id: 5 },
    ],
    skipDuplicates: true,
  });

  console.log("Site Role Permissions added successfully", userSiteRolePermission);
}
async function createManyTasks() {
  var a = []; 
  for (let i = 0; i < 100; i++) {
    a.push({
      table_name: "um_user", 
      pk_name: "user_id", 
      priority: "High", 
      task_by_user: 1, 
      created_at: new Date(),
      task_name: "Cifu " + i
    });
  }

  const tasks = await prisma.um_task.createMany({
    data: a, // Correct key for passing the array
    skipDuplicates: true, // Prevent duplicate entries
  });

  console.log("Tasks added successfully", tasks);
}

async function createChats() {
    const chats = await prisma.um_chat.createMany({
      data: [
        {
          user_id: 3,
          site_id: 1,
          support_id: 1,
          status_id: 2,
          socket_id: 'socket123',
          created_at: new Date(),
          updated_at: new Date()
        },
        {
          user_id: 3,
          site_id: 2,
          support_id: 1,
          status_id: 3,
          socket_id: 'socket124',
          created_at: new Date(),
          updated_at: new Date()
        },
        {
          user_id: 3,
          site_id: 1,
          status_id: 1,
          created_at: new Date(),
          updated_at: new Date()
        }
      ]
    });
    console.log("Chats added successfully", chats);
}

async function createChatMessages() {
    const messages = await prisma.um_chat_message.createMany({
      data: [
        {
          chat_id: 7,
          sender_type: 'user',
          sender_id: 3,
          content: 'Hi, I need help with my account',
          created_at: new Date()
        },
        {
          chat_id: 7,
          sender_type: 'support',
          sender_id: 1,
          content: 'Hello! How can I assist you today?',
          created_at: new Date()
        },
        {
          chat_id: 7,
          sender_type: 'user',
          sender_id: 3,
          content: 'Having issues with login',
          created_at: new Date()
        },
        {
          chat_id: 8,
          sender_type: 'support',
          sender_id: 2,
          content: 'Let me check that for you',
          created_at: new Date()
        }
      ]
    });
    console.log("Chat messages added successfully", messages);
  }

async function createChatTickets() {
  const tickets = await prisma.um_chat_ticket.createMany({
    data: [
      {
        ticket_uuid: "TICKET-" + Math.random().toString(36).substring(2, 10), 
        chat_id: 7,
        email: "user1@example.com", 
        title: 'Account Access Issue',
        description: 'Customer unable to access account settings',
        priority: 'MEDIUM',
        status_id: 2,
        assigned_to: 1,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        ticket_uuid: "TICKET-" + Math.random().toString(36).substring(2, 10), 
        chat_id: 8,
        email: "user2@example.com", 
        title: 'Login Problem',
        description: 'Customer reporting login failures',
        priority: 'HIGH',
        status_id: 3,
        assigned_to: 2,
        created_at: new Date(),
        updated_at: new Date()
      }
    ]
  });
  console.log("Chat tickets added successfully", tickets);
}
async function createFaqs() {
  const faqs = await prisma.um_faq.createMany({
    data: [
      {
        site_id: 4,
        question: 'How do I reset my password?',
        answer: 'Click on the "Forgot Password" link on the login page...',
        keywords: ['password', 'reset', 'login'],
        category: 'Account',
        status_id: 1,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        site_id: 4,
        question: 'Where can I find my order history?',
        answer: 'You can find your order history in your account dashboard...',
        keywords: ['order', 'history', 'purchase'],
        category: 'Orders',
        status_id: 1,
        created_at: new Date(),
        updated_at: new Date()
      }
    ]
  });
  console.log("FAQs added successfully", faqs);
}
async function createTicketAssets() {
   
    const existingMessageIds = await prisma.um_chat_message.findMany({
        select: { 
            message_id: true 
        }
    });

    const messageIdSet = new Set(existingMessageIds.map(msg => msg.message_id)); 


    const assets = await prisma.um_ticket_asset.createMany({
      data: [
        {
          message_id: messageIdSet.has(1) ? 1 : null, 

          file_name: "screenshot.png",
          file_type: "image/png",
          file_size: 256000,
          uploaded_at: new Date()
        },
        {
          message_id: messageIdSet.has(2) ? 2 : null, 

          file_name: "error_log.txt",
          file_type: "text/plain",
          file_size: 1024,
          uploaded_at: new Date()
        },
        {
          message_id: messageIdSet.has(3) ? 3 : null, 

          file_name: "system_report.pdf",
          file_type: "application/pdf",
          file_size: 512000,
          uploaded_at: new Date()
        }
      ].filter(asset => asset.message_id !== null) 

    });
    console.log("Ticket assets added successfully", assets);
}

async function addTasksToQueue() {
    // Retrieve the status IDs for 'completed' and 'failed' statuses
    const completedStatus = await prisma.um_status.findUnique({
      where: { status_name: "Completed" },
    });
  
    const failedStatus = await prisma.um_status.findUnique({
      where: { status_name: "Failed" },
    });
  
    const tasks = [
      {
        task_id: 1, 

        user_id: null, 

        record_id: null, 

        status_id: completedStatus.status_id,
        payload: { message: "Task completed successfully" }, 

      },
      {
        task_id: 2, 

        user_id: null, 

        record_id: null, 

        status_id: failedStatus.status_id,
        payload: { message: "Task failed" }, 

      },
    ];
  
    

    const taskQueueEntries = await prisma.um_task_queue.createMany({
      data: tasks,
    });
  
    console.log("Tasks added to queue successfully", taskQueueEntries);
  }

async function main() {
  try {
    // 1. Basic setup - no dependencies
    // await addStatus();  // Creates statuses first as many tables depend on status_id
    
    // // 2. Core entities
    // await addUsers();   // Depends on status
    // await createManySites();  // Depends on status
    
    // // 3. Role and Permission setup
    // await createManyRoles();        // Independent
    // await createManyPermissions();   // Independent
    // await createManyRolePermissions(); // Depends on roles and permissions
    
    // // 4. Complex relationships
    // await createManySiteRolePermissions(); // Depends on users, sites, and role_permissions
    
    // // 5. Additional features
    // await createManyTasks();  // Depends on users
    
    // 6. Chat related (optional)
    await createChats();          // Depends on users, sites, status
    await createChatMessages();   // Depends on chats, users
    await createChatTickets();    // Depends on chats, users, status
    //  await createTicketAssets();
    // 7. Other features
    await createFaqs();  // Depends on sites, status
    // await addTasksToQueue();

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