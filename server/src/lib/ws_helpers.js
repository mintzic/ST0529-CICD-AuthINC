function messagePlaceholder(message) {
  return {
    ...(message.ticket_id && { ticketId: message.ticket_id }),
    ...(message.chat_id && { chatId: message.chat_id }),
    senderType: message.sender_type,
    contentId: message.message_id,
    content: message.content,
    senderId: message.sender_id || message.socket_id,
    timestamp: message.created_at || new Date().toISOString(),
    ...(message.um_ticket_asset && {
      file: {
        name: message.um_ticket_asset.metadata.originalName,
        type: message.um_ticket_asset.file_type,
        size: message.um_ticket_asset.file_size,
        path: message.um_ticket_asset.file_path,
        metadata: message.um_ticket_asset.metadata,
      },
    }),
  };
}

function chatPlaceholder(chat) {
  return {
    chatId: chat.chat_id,
    userId: chat.user_id,
    siteId: chat.site_id,
    statusId: chat.status_id,
    lastMessage: chat.um_chat_message[0]?.content,
    status: chat.um_status?.status_name,
    socketId: chat.socket_id,
    createdAt: chat.created_at,
    updatedAt: chat.updated_at,
    deletedAt: chat.deleted_at,
  };
}

function ticketPlaceholder(ticket) {
  return {
    ticketId: ticket.ticket_id,
    ticketNumber: ticket.ticket_uuid,
    email: ticket.um_user?.email,
    title: ticket.title,
    description: ticket.description,
    priority: ticket.priority,
    status: ticket.um_status?.status_name,
    userId: ticket.user_id,
    assignedTo: ticket.assigned_to,
    createdAt: ticket.created_at,
    updatedAt: ticket.updated_at,
    resolvedAt: ticket.resolved_at,
  };
}

module.exports = { messagePlaceholder, chatPlaceholder, ticketPlaceholder };
