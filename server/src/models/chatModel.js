const prisma = require('../models/prisma');
const { getOrCreateStatus } = require('../lib/cr_status');

module.exports.deleteChat = async (chat_id) => {
  try {
    const chat = await prisma.um_support_chat.delete({ where: { chat_id } });
    return chat;
  } catch (error) {
    throw error;
  }
};

module.exports.getUserData = async (user_id) => {
  try {
    const userData = await prisma.um_user.findFirst({
      where: {
        user_id,
      },
    });
    return userData;
  } catch (error) {
    console.error('');
  }
};

module.exports.updateChatStatus = async (chat_id, status_name) => {
  try {
    const status = await getOrCreateStatus(status_name);

    const chat = await prisma.um_chat.update({
      where: {
        chat_id,
      },
      data: {
        status_id: status?.status_id,
      },
    });

    return chat;
  } catch (error) {
    console.error('Error updating chat status:', error);
    throw error;
  }
};

module.exports.assignSupportToChat = async (chat_id, support_id) => {
  try {
    const chat = await prisma.um_chat.update({
      where: {
        chat_id: chat_id,
      },
      data: {
        support_id: support_id,
      },
    });

    return chat;
  } catch (error) {
    console.error('Error assigning support to chat:', error);
    throw error;
  }
};

module.exports.getChatMsgHistory = async (chat_id) => {
  try {
    const messages = await prisma.um_chat_message.findMany({
      where: {
        chat_id,
        ticket_id: null,
      },
      orderBy: {
        created_at: 'asc',
      },
    });

    return messages;
  } catch (error) {
    console.error('Error fetching chat message history:', error);
    throw error;
  }
};

module.exports.getTicketMsgHistory = async (chat_id, ticket_id) => {
  try {
    if (!chat_id && !ticket_id) {
      throw new Error('Both chat_id and ticket_id cannot be null');
    }

    const messages = await prisma.um_chat_message.findMany({
      where: {
        chat_id,
        ticket_id,
      },
      orderBy: {
        created_at: 'asc',
      },
    });

    return messages;
  } catch (error) {
    console.error('Error fetching ticket message history:', error);
    throw error;
  }
};

module.exports.getActiveSupportChats = async (user_id) => {
  try {
    const status = await getOrCreateStatus('Pending');
    let userChat = [];

    if (user_id) {
      userChat = await prisma.um_chat.findMany({
        where: {
          user_id: user_id,
        },
        include: {
          um_status: true,
          um_chat_message: {
            orderBy: {
              created_at: 'desc',
            },
            take: 1,
          },
        },
      });
    }

    const pendingChats = await prisma.um_chat.findMany({
      where: {
        status_id: status?.status_id,
      },
      include: {
        um_status: true,
        um_chat_message: {
          orderBy: {
            created_at: 'desc',
          },
          take: 1,
        },
      },
    });

    console.log(`UserId: ${user_id}`);

    return [...pendingChats, ...userChat];
  } catch (error) {
    console.error('Error fetching active support chats:', error);
    throw error;
  }
};

module.exports.createChat = async (user_id, site_id, socket_id) => {
  try {
    const now = new Date().toISOString();
    if (!user_id && !site_id && !socket_id) {
      throw new Error('Impossible to have no socket_Id');
    }
    const status = await getOrCreateStatus('Pending');

    const newChat = await prisma.um_chat.create({
      data: {
        user_id: user_id,
        site_id: site_id,
        status_id: status?.status_id,
        socket_id: socket_id,
        created_at: now,
        updated_at: now,
      },
    });
    return newChat;
  } catch (error) {
    console.error('Error in createChat:', error);
    throw error;
  }
};

module.exports.addMessage = async ({ chatId, senderId, content, senderType }) => {
  try {
    const sender = !isNaN(senderId) ? parseInt(senderId) : null;
    const socket = typeof senderId === 'string' ? senderId : null;

    if (!['bot', 'system'].includes(senderType) && !sender && !socket) {
      throw new Error('Both sender_id and socket_id cannot be null');
    }

    const newMessage = await prisma.um_chat_message.create({
      data: {
        chat_id: chatId,
        sender_id: sender,
        socket_id: socket,
        content: content,
        sender_type: senderType,
        created_at: new Date().toISOString(),
      },
    });

    return newMessage;
  } catch (error) {
    console.error('Error adding message:', error);
    throw error;
  }
};
module.exports.getChatById = async (chat_id) => {
  try {
    const chat = await prisma.um_chat.findFirst({ where: { chat_id } });
    return chat;
  } catch (error) {
    console.error('Error getChatByID: ', error);
    throw error;
  }
};

module.exports.findMatchingFAQs = async (site_id, content) => {
  try {
    const messageLower = content.toLowerCase();

    const status = await getOrCreateStatus('Active');

    const faqs = [];

    // const faqs = await prisma.um_faq.findMany({
    //   where: {
    //     ...(site_id && { site_id: site_id }),
    //     status_id: status?.status_id,
    //   },
    //   select: {
    //     answer: true,
    //     keywords: true,
    //     question: true,
    //   },
    // });

    if (faqs.length === 0) {
      console.log('No FAQs found');
      return null;
    }

    const matchedFaqs = faqs
      .map((faq) => {
        const keywordArray = faq.keywords
          .replace(/[{\}]/g, '')
          .split(',')
          .map((k) => k.trim().toLowerCase());

        const matchCount = keywordArray.filter((keyword) => messageLower.includes(keyword)).length;

        return {
          ...faq,
          matchCount,
        };
      })
      .filter((faq) => faq.matchCount > 0);

    if (matchedFaqs.length === 0) {
      return null;
    }

    const highestMatchCount = Math.max(...matchedFaqs.map((faq) => faq.matchCount));

    const bestMatches = matchedFaqs.filter((faq) => faq.matchCount === highestMatchCount);

    return {
      matches: bestMatches.map((match) => ({
        question: match.question,
        answer: match.answer,
      })),
    };
  } catch (error) {
    console.error('Error finding matching FAQs:', error);
    throw error;
  }
};
