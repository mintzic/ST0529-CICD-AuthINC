const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

module.exports.getAllChats = async () => {
  try {
    const chats = await prisma.um_support_chat.findMany();
    return chats;
  } catch (error) {
    throw error;
  }
};

module.exports.getUniqueChat = async (chat_id) => {
  try {
    const chat = await prisma.um_support_chat.findUnique({ where: { chat_id } });
    return chat;
  } catch (error) {
    throw error;
  }
};

module.exports.deleteChat = async (chat_id) => {
  try {
    const chat = await prisma.um_support_chat.delete({ where: { chat_id } });
    return chat;
  } catch (error) {
    throw error;
  }
};

module.exports.getAllMessages = async (chat_id) => {
  try {
    const messages = await prisma.um_support_message.findMany({
      where: { chat_id },
    });
    return messages;
  } catch (error) {
    throw error;
  }
};

module.exports.deleteMessage = async (message_id) => {
  try {
    const message = await prisma.um_support_message.delete({ where: { message_id } });
    return message;
  } catch (error) {
    throw error;
  }
};

module.exports.getActiveChats = async () => {
  try {
    const chats = await prisma.um_support_chat.findMany({ where: { status_id: 1 } });//if the active status id is 1
    return chats;
  } catch (error) {
    throw error;
  }
};

module.exports.getActiveChatsByUserId = async (user_id) => {
  try {
    const chats = await prisma.um_support_chat.findMany({ where: { status: 'active', user_id } });
    return chats;
  } catch (error) {
    throw error;
  }
};
