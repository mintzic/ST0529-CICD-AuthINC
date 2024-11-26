const { chat_status, socket_rooms, socket_events } = require('../lib/ws_events');
const model = require('../models/ticketModel');
const { messagePlaceholder, ticketPlaceholder } = require('../lib/ws_helpers');

async function handleTicketConnection(io, socket) {
  try {
    if (socket.userType === 'support') {
      const assignedTickets = await model.getTicketsByAgentId(socket.userId);
      for (const ticket of assignedTickets) {
        socket.join(`ticket:${ticket.ticket_id}`);
      }
    }
  } catch (error) {
    throw new Error('Ticket connection handling failed: ' + error.message);
  }
}

// to send the message to the client and recieve
async function handleTicketMessage(io, socket, message) {
  try {
    if (!message.content || !message.ticketId) {
      throw new Error('Invalid message format');
    }

    const ticketMessage = await model.addTicketMessage({
      ticketId: message.ticketId,
      content: message.content,
      senderId: socket.userId,
      senderType: socket.userType,
      socketId: socket.id,
    });

    if (message.file) {
      const asset = await model.addTicketAsset({
        messageId: ticketMessage.message_id,
        fileName: message.file.name,
        fileType: message.file.type,
        fileSize: message.file.size,
      });
      ticketMessage.asset = asset;
    }

    io.to(`ticket:${message.ticketId}`).emit('ticket_message', messagePlaceholder(ticketMessage));

    const ticket = await model.getTicketById(message.ticketId);
    if (ticket.status_id === TICKET_STATUS.RESOLVED && socket.userType !== 'support') {
      await model.updateTicketStatus(message.ticketId, TICKET_STATUS.IN_PROGRESS);
      io.to(`ticket:${message.ticketId}`).emit('ticket_updated', ticketPlaceholder(ticket));
    }
  } catch (error) {
    throw new Error('Ticket message handling failed: ' + error.message);
  }
}

// to display previous ticket history
async function handleTicketHistory(io, socket, ticketId) {
  try {
    const ticket = await model.getTicketById(ticketId);
    if (!ticket) throw new Error('Ticket not found');
    if (socket.userType !== 'support' && socket.userId !== ticket.user_id) {
      throw new Error('Unauthorized to view ticket history');
    }

    const messageHistory = await model.getTicketMessageHistory(ticketId);
    socket.join(`ticket:${ticketId}`);
    socket.emit(
      'ticket_history',
      messageHistory.map((msg) => messagePlaceholder(msg))
    );
    socket.emit('ticket_details', ticketPlaceholder(ticket));
  } catch (error) {
    throw new Error('Ticket history retrieval failed: ' + error.message);
  }
}

// when the ticket is closed
async function handleTicketClosed(io, socket, ticketId) {
  try {
    const ticket = await model.getTicketById(ticketId);
    if (!ticket || ticket.status_id === TICKET_STATUS.CLOSED) {
      throw new Error('Invalid ticket or already closed');
    }
    if (socket.userType !== 'support' && socket.userId !== ticket.user_id) {
      throw new Error('Unauthorized to close ticket');
    }

    const systemMessage = await model.addTicketMessage({
      ticketId,
      content: 'Ticket has been closed',
      senderType: 'system',
    });

    await model.updateTicketStatus(ticketId, TICKET_STATUS.CLOSED);
    const updatedTicket = await model.getTicketById(ticketId);

    io.to(`ticket:${ticketId}`).emit('ticket_message', messagePlaceholder(systemMessage));
    io.to(`ticket:${ticketId}`).emit('ticket_closed', ticketPlaceholder(updatedTicket));
    io.to('support').emit('ticket_updated', ticketPlaceholder(updatedTicket));

    const room = io.sockets.adapter.rooms.get(`ticket:${ticketId}`);
    if (room) {
      room.forEach((socketId) => {
        io.sockets.sockets.get(socketId).leave(`ticket:${ticketId}`);
      });
    }
  } catch (error) {
    throw new Error('Ticket closure failed: ' + error.message);
  }
}

// when the ticket is disconnected
async function handleTicketDisconnection(io, socket) {
  try {
    if (socket.userType === 'support') {
      const assignedTickets = await model.getTicketsByAgentId(socket.userId);
      for (const ticket of assignedTickets) {
        if (ticket.status_id === TICKET_STATUS.IN_PROGRESS) {
          await model.updateTicketStatus(ticket.ticket_id, TICKET_STATUS.OPEN);
          io.to('support').emit('ticket_updated', ticketPlaceholder(ticket));
        }
      }
    }

    socket.rooms.forEach((room) => {
      if (room.startsWith('ticket:')) socket.leave(room);
    });
  } catch (error) {
    throw new Error('Ticket disconnection handling failed: ' + error.message);
  }
}

module.exports = {
  handleTicketConnection,
  handleTicketMessage,
  handleTicketHistory,
  handleTicketClosed,
  handleTicketDisconnection,
};
