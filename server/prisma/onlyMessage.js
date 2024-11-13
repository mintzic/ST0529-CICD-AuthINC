require('dotenv').config();
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();


async function createChatMessages() {
    const messages = await prisma.um_chat_message.createMany({
      data: [
        {
            message_id: 24,
          chat_id: 1,
          sender_type: 'user',
          sender_id: 3,
          content: 'Hi, I need help with my account1111',
          created_at: new Date()
        },
        {
            message_id: 25,
          chat_id: 1,
          sender_type: 'user',
          sender_id: 3,
          content: 'Hello?111',
          created_at: new Date()
        },
        {
            message_id: 26,
          chat_id: 1,
          sender_type: 'user',
          sender_id: 3,
          content: 'Having issues with logi111n',
          created_at: new Date()
        },
        {
            message_id: 27,
          chat_id: 1,
          sender_type: 'user',
          sender_id: 3,
          content: 'Let me che1111ck ',
          created_at: new Date()
        }
      ]
    });
    console.log("Chat messages added successfully", messages);
  }
  async function main() {
    try {

      // 6. Chat related (optional)      // Depends on users, sites, status
      await createChatMessages();   // Depends on chats, users

  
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