const { um_ticket_message } = require("../models/prisma");

// lib/ws_events.js
const socket_events = {
  connect: 'connection',
  init: 'init',
  // ---------------------------------------------
  chat_connect: 'chat_connect',
  chat_disconnect: 'disconnect',
  error: 'error',
  chat_message: 'chat_message',
  chat_history: 'chat_history',
  pick_chat: 'pick_chat',
  chat_picked: 'chat_picked',
  new_chat: 'new_chat',
  active_chats: 'active_chats',
  support_joined: 'support_joined',
  chat_closed: 'chat_closed',
  // ---------------------------------------------
  ticket_connect: 'ticket_connect',
  ticket_message: 'ticket_message',
  ticket_history: 'ticket_history',
  new_ticket: 'new_ticket',
  ticket_disconnect: 'ticket_disconnect',
  create_ticket: 'create_ticket',
  ticket_created: 'ticket_created',
  update_ticket: 'update_ticket',
  ticket_updated: 'ticket_updated',
  assign_ticket: 'assign_ticket',
  ticket_assigned: 'ticket_assigned',
  get_tickets: 'get_tickets',
  tickets_list: 'tickets_list',
  file_upload: 'file_upload',
  file_uploaded: 'file_uploaded',
  ticket_disconnect: 'disconnect',
};

const socket_rooms = {
  support: 'support',
  user: 'chat',
};

const chat_status = {
  pending_support: 'Pending',
  in_progress: 'InProgress',
  closed: 'Closed',
  bot_active: 'BotActive',
};

const ticket_status = {
  open: 'TICKET_OPEN',
  in_progress: 'TICKET_IN_PROGRESS',
  pending_user: 'TICKET_PENDING_USER',
  resolved: 'TICKET_RESOLVED',
  closed: 'TICKET_CLOSED',
};

const ticket_priority = {
  low: 'LOW',
  medium: 'MEDIUM',
  high: 'HIGH',
  urgent: 'URGENT',
};

module.exports = {
  socket_events,
  socket_rooms,
  chat_status,
  ticket_status,
  ticket_priority,
};
