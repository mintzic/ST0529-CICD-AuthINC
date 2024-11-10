// lib/ws_events.js
const SOCKET_EVENTS = {
  CONNECT: "connection",
  DISCONNECT: "disconnect",
  ERROR: "error",
  CHAT_MESSAGE: "chat_message",
  CHAT_HISTORY: "chat_history",
  PICK_CHAT: "pick_chat",
  CHAT_PICKED: "chat_picked",
  NEW_CHAT: "new_chat",
  ACTIVE_CHATS: "active_chats",
  SUPPORT_JOINED: "support_joined",
  CHAT_CLOSED: "chat_closed",
  // ---------------------------------------------
  CREATE_TICKET: "create_ticket",
  TICKET_CREATED: "ticket_created",
  UPDATE_TICKET: "update_ticket",
  TICKET_UPDATED: "ticket_updated",
  ASSIGN_TICKET: "assign_ticket",
  TICKET_ASSIGNED: "ticket_assigned",
  GET_TICKETS: "get_tickets",
  TICKETS_LIST: "tickets_list",
  FILE_UPLOAD: "file_upload",
  FILE_UPLOADED: "file_uploaded",
};

const CHAT_STATUS = {
  PENDING_SUPPORT: "CHAT_PENDING_SUPPORT",
  IN_PROGRESS: "CHAT_IN_PROGRESS",
  CLOSED: "CHAT_CLOSED",
  BOT_ACTIVE: "CHAT_BOT_ACTIVE",
};

const TICKET_STATUS = {
  OPEN: "TICKET_OPEN",
  IN_PROGRESS: "TICKET_IN_PROGRESS",
  PENDING_USER: "TICKET_PENDING_USER",
  RESOLVED: "TICKET_RESOLVED",
  CLOSED: "TICKET_CLOSED",
};

const TICKET_PRIORITY = {
  LOW: "LOW",
  MEDIUM: "MEDIUM",
  HIGH: "HIGH",
  URGENT: "URGENT",
};

module.exports = {
  SOCKET_EVENTS,
  CHAT_STATUS,
  TICKET_STATUS,
  TICKET_PRIORITY,
};
