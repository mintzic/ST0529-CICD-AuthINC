const SOCKET_EVENTS = {
  CONNECT: 'connection',
  DISCONNECT: 'disconnect',
  ERROR: 'error',
  CHAT_MESSAGE: 'chat_message',
  CHAT_HISTORY: 'chat_history',
  PICK_CHAT: 'pick_chat',
  CHAT_PICKED: 'chat_picked',
  NEW_CHAT: 'new_chat',
  ACTIVE_CHATS: 'active_chats',
  SUPPORT_JOINED: 'support_joined',
  CHAT_CLOSED: 'chat_closed',
};

const CHAT_STATUS = {
  PENDING_SUPPORT: 'CHAT_PENDING_SUPPORT',
  IN_PROGRESS: 'CHAT_IN_PROGRESS',
  CLOSED: 'CHAT_CLOSED',
};

module.exports = { SOCKET_EVENTS, CHAT_STATUS };
