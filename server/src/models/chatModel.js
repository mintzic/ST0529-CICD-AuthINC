const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const ACTIVE_STATUS = 1;





module.exports.deleteChat = async (chat_id) => {
  try {
    const chat = await prisma.um_support_chat.delete({ where: { chat_id } });
    return chat;
  } catch (error) {
    throw error;
  }
};



// module.exports.getActiveChats = async () => {
//   try {
//     const chats = await prisma.um_support_chat.findMany({ where: { status_id: 1 } });
//     return chats;
//   } catch (error) {
//     throw error;
//   }
// };

// module.exports.getActiveChatsByUserId = async (user_id) => {
//   try {
//     const chats = await prisma.um_support_chat.findMany({ where: { status: '1', user_id } });
//     return chats;
//   } catch (error) {
//     throw error;
//   }
// };



module.exports.getActiveSupportChats = async () => {
  try {
    const chats = await prisma.um_chat.findMany({
      where: {
        status_id: ACTIVE_STATUS
      }
    });
    
    return chats;
  } catch (error) {
    console.error('Error fetching active support chats:', error);
    throw error;
  }
};

module.exports.CreateChat = async (user_id, site_id, socket_id) => {
  try {
    const now = new Date().toISOString();
 if(!user_id && !site_id && !socket_id){
  throw new Error('Impossible to have no socket_Id');
    }
    const newChat = await prisma.um_chat.create({  
      data: {
        user_id: user_id,
        site_id: site_id,
        status_id: 1,
        socket_id: socket_id,
        created_at: now,
        updated_at: now
      }
    });
    return newChat;
  } catch (error) {
    console.error('Error in findOrCreateChat:', error);
    throw error;
  }
};

module.exports.addMessage = async ({ 
  chatId, 
  content, 
  senderType,
  socketId

})=>{
  try {
    const newMessage = await prisma.um_support_message.create({
      data: {
        chat_id: chatId,
        content: content,
        sender_type: senderType,
        created_at: new Date().toISOString(),
        socket_id : socketId
      }
        });
        
        return newMessage;
      } catch (error) {
        console.error('Error adding message:', error);
        throw error;
      }
};
module.exports.getChatById = async (chat_id) => {
  try {
    const chat = await prisma.um_chat.findUnique({ where: { chat_id } });
    return chat;
  } catch (error) {
    console.error("Error getChatByID: ", error);
    throw error;
  }
};

module.exports.findMatchingFAQs = async (site_id, content) => {
  try {
    const messageLower = content.toLowerCase();
    
    const faqs = await prisma.um_faq.findMany({
      where: {
        site_id: site_id,
        status_id : 1
      },
      select: {
        answer: true,
        keywords: true,
        question: true,

      }
    });

    const matchedFaqs = faqs.map(faq => {
      const keywordArray = faq.keywords
        .replace(/[{\}]/g, '')
        .split(',')
        .map(k => k.trim().toLowerCase());
      
      const matchCount = keywordArray.filter(keyword => 
        messageLower.includes(keyword)
      ).length;

      return {
        ...faq,
        matchCount
      };
    }).filter(faq => faq.matchCount > 0);

    if (matchedFaqs.length === 0) {
      return null;
    }

    const highestMatchCount = Math.max(...matchedFaqs.map(faq => faq.matchCount));

    const bestMatches = matchedFaqs.filter(faq => faq.matchCount === highestMatchCount);

    return {
      matches: bestMatches.map(match => ({
        question: match.question,
        answer: match.answer,
      }))
    };
  } catch (error) {
    console.error("Error finding matching FAQs:", error);
    throw error;
  }
};



