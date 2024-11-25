const prisma = require('../models/prisma');
const { getOrCreateStatus } = require('../lib/cr_status');

module.exports.deleteChat = async (chat_id) => {
  try {
    const chat = await prisma.um_support_chat.delete({ where: { chat_id } });
    return chat;
  } catch (error) {
    console.error('Error deleteChat: ', error);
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
    console.error('Error getUserData: ', error);
    throw error;
  }
};

module.exports.disconnectSupport = async (user_id) => {
  try {
    const status = await getOrCreateStatus('Pending');

    await prisma.um_chat.updateMany({
      where: {
        support_id: user_id,
      },
      data: {
        support_id: null,
        status_id: status?.status_id,
      },
    });
  } catch (error) {
    console.error('Error disconnectSupport: ', error);
    throw error;
  }
};

module.exports.updateChatStatus = async (chat_id, user_id, status_name) => {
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
    const status = await getOrCreateStatus('InProgress');

    const chat = await prisma.um_chat.update({
      where: {
        chat_id: chat_id,
      },
      data: {
        support_id: support_id,
        status_id: status?.status_id,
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
          support_id: user_id,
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

    // userChat.forEach((c) => console.log(c));
    // console.log();
    // pendingChats.forEach((c) => console.log(c));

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

module.exports.addMessage = async ({ chatId, senderId, ticketId, content, senderType }) => {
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
        ticket_id: ticketId,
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

// For client
module.exports.getChatByUserId = async (user_id) => {
  try {
    const user = !isNaN(user_id) ? parseInt(user_id) : null;
    const socket = typeof user_id === 'string' ? user_id : null;

    const chat = await prisma.um_chat.findFirst({
      where: {
        ...(user && { user_id: user }),
        ...(socket && { socket_id: socket }),
      },
    });

    return chat;
  } catch (error) {
    console.error('Error getChatByUserId', error);
    throw error;
  }
};

module.exports.findMatchingFAQs = async (site_id, content) => {
  try {
    // Input validation
    if (!content || typeof content !== 'string') {
      console.log('Invalid content provided');
      return null;
    }

    const messageLower = content.toLowerCase().trim();

    // Get active status
    const status = await getOrCreateStatus('Active');
    if (!status) {
      console.log('Could not determine active status');
      return null;
    }

    // Fetch FAQs
    const faqs = await prisma.um_faq.findMany({
      where: {
        AND: [{ status_id: status.status_id }, site_id ? { site_id: parseInt(site_id) } : {}],
      },
      select: {
        answer: true,
        keywords: true,
        question: true,
        category: true,
      },
    });

    if (!faqs || faqs.length === 0) {
      console.log('No FAQs found in database');
      return null;
    }

    // Process and match FAQs
    const matchedFaqs = faqs
      .map((faq) => {
        const keywordArray = Array.isArray(faq.keywords) ? faq.keywords : [];

        const matchCount = keywordArray.reduce((count, keyword) => {
          if (typeof keyword === 'string' && messageLower.includes(keyword.toLowerCase())) {
            return count + 1;
          }
          return count;
        }, 0);

        const questionWords = faq.question.toLowerCase().split(/\s+/);
        const contentWords = messageLower.split(/\s+/);

        const questionMatchCount = contentWords.reduce((count, word) => {
          if (questionWords.includes(word)) {
            return count + 0.5;
          }
          return count;
        }, 0);

        const totalMatchScore = matchCount + questionMatchCount;

        return {
          ...faq,
          matchScore: totalMatchScore,
        };
      })
      .filter((faq) => faq.matchScore > 0);

    if (matchedFaqs.length === 0) {
      console.log('No matching FAQs found');
      return null;
    }

    const sortedMatches = matchedFaqs.sort((a, b) => b.matchScore - a.matchScore);
    const highestScore = sortedMatches[0].matchScore;
    const threshold = highestScore * 0.7;

    const bestMatches = sortedMatches.filter((faq) => faq.matchScore >= threshold).slice(0, 3); // Limit to top 3 matches

    return {
      matches: bestMatches.map((match) => ({
        question: match.question,
        answer: match.answer,
        category: match.category,
        relevanceScore: ((match.matchScore / highestScore) * 100).toFixed(1) + '%',
      })),
      totalMatches: matchedFaqs.length,
    };
  } catch (error) {
    console.error('Error finding matching FAQs:', error);
    throw error;
  }
};
