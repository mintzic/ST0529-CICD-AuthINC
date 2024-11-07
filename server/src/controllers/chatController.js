const chatModel = require('../models/chatModel');
const { io } = require('./socket'); 

// getting all chats 
module.exports.getAllChats = async (req, res) => {
  try {
    const chats = await chatModel.getAllChats();
    res.json(chats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// creating a new chat 
module.exports.newChatSession = async(req, res) => {
  const { user_id } = res.locals;
  try {
    const chat = await ChatModel.createChatSession(userId);
    res.json(chat);
  } catch(error) {
    res.status(500).json({ error: error.message });
  }
}

// retrieving a specific chat 
module.exports.getUniqueChat = async (req, res) => {
  const { chat_id } = req.params;
  try {
    const chat = await chatModel.getUniqueChat(chat_id);

    // chat not found 
    if (!chat) {
      return res.status(404).json({ error: 'Chat not found' });
    }
    res.json(chat);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// delete specific chat
module.exports.deleteChat = async (req, res) => {
  const { chat_id } = req.params;
  try {
    const chat = await chatModel.deleteChat(chat_id);
    io.emit('chat_deleted', chat_id); 
    res.json({ message: 'Chat deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// delete message
module.exports.deleteMessage = async (req, res) => {
  const { message_id } = req.params;
  try {
    const message = await chatModel.deleteMessage(message_id);
    io.emit('message_deleted', message_id); // Emit event to update clients
    res.json({ message: 'Message deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// uploading file 
module.exports.uploadFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const fileUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    res.json({
      fileUrl,
      fileName: req.file.originalname,
      fileType: req.file.mimetype
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}
module.exports.getActiveChats = async (req, res) => {
  try{
    const chats = await chatModel.getActiveChats();
    res.json(chats);
  }catch(error){
    res.status(500).json({ error: error.message });
  }
}


module.exports.getActiveChatsByUserId = async (req, res) => {
  try{
    const { user_id } = res.locals;

  }catch(error){
    res.status(500).json({ error: error.message });
  }
}
