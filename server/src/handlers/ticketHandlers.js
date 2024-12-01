const model = require('../models/ticketModel');
const { handleSocketFileUpload, cleanupOnError } = require('../middleware/uploadMiddleware');
const { ticket_status, socket_rooms, socket_events } = require('../lib/ws_events');
const { messagePlaceholder, ticketPlaceholder } = require('../lib/ws_helpers');

// handle connection
async function handleConnection(io, socket) {
  try {
    // log connection with actual values
    const actualUserType = socket.userType;

    if (actualUserType === 'support') {
      console.log('Initializing support ticket');
      await supportTicketInit(io, socket);
    } else if (actualUserType === 'user') {
      console.log('Initializing client ticket');
      await clientTicketInit(io, socket, socket.userId);
    } else {
      throw new Error('Invalid user type');
    }
  } catch (error) {
    console.error('Connection handler error:', error);
    socket.emit('error', { message: 'Connection error occurred' });
  }
}

async function supportTicketInit(io, socket) {
  try {
    socket.join(socket_rooms.support);

    const activeTickets = await model.getActiveSupportTickets(parseInt(socket.userId));
    socket.emit(
      socket_events.ticket_list,
      activeTickets.map((c) => ticketPlaceholder(c))
    );
  } catch (error) {
    console.error('Support ticket init error:', error);
    socket.emit(socket_events.error, {
      message: 'Error retrieving active tickets',
    });
  }
}

async function clientTicketInit(io, socket, userId) {
  try {
    const tickets = await model.getTicketsByUserId(parseInt(userId));

    tickets.forEach((ticket) => {
      socket.join(`${socket_rooms.ticket}:${ticket.ticket_id}`);
    });

    socket.emit(
      socket_events.ticket_list,
      tickets.map((c) => ticketPlaceholder(c))
    );
  } catch (error) {
    console.error('Client ticket init error:', error);
    socket.emit(socket_events.error, {
      message: 'Error retrieving tickets',
    });
  }
}

// handle ticket message
async function handleTicketMessage(io, socket, message) {
  try {
    console.log('Ticket message:', message);

    if (!message.ticketId && (!message.content || !message.file)) {
      throw new Error('Message must contain content or file');
    }

    const newMessage = {
      ticketId: message.ticketId,
      content: message.content || '',
      senderId: socket.userId,
      senderType: socket.userType,
    };
    if (message.file) {
      const file = await handleSocketFileUpload(message.file);
      newMessage['file'] = {
        name: file.filename,
        type: file.mimetype,
        size: file.size,
        path: file.path,
        metaData: {
          uniqueName: file.filename,
          originalName: file.originalname,
          author: socket.handshake.address,
        },
      };
    }

    console.log(newMessage);

    const ticketMessage = await model.addTicketMessage(newMessage);

    io.to(`ticket:${message.ticketId}`).emit(socket_events.ticket_message, messagePlaceholder(ticketMessage));
  } catch (error) {
    console.error('Ticket message error:', error);
    socket.emit(socket_events.error, {
      message: 'Error sending ticket message',
    });
  }
}

// handle ticket history
async function handleTicketHistory(io, socket, ticketId) {
  try {
    const ticket_id = parseInt(ticketId);

    const messageHistory = await model.getTicketMessageHistory(ticket_id);
    socket.emit(
      socket_events.ticket_history,
      messageHistory.map((msg) => messagePlaceholder(msg))
    );
  } catch (error) {
    console.error('Ticket history error:', error);
    socket.emit(socket_events.error, {
      message: 'Error retrieving ticket history',
    });
  }
}

async function handleAssignTicket(io, socket, ticketId) {
  console.log('Picking up ticket', ticketId);
  try {
    const user_id = parseInt(socket.userId);
    const ticket_id = parseInt(ticketId);

    const ticket = await model.getTicketById(ticket_id);

    if (!ticket || !ticket.assigned_to === parseInt(socket.userId)) {
      throw new Error('Invalid ticket or already assigned');
    }

    if (!ticket.assigned_to && ticket.um_status.status_name !== ticket_status.resolved) {
      await model.assignSupportToTicket(ticket_id, user_id);
    }

    socket.join(`${socket_rooms.ticket}:${ticket_id}`);

    const ticketHistory = await model.getTicketMessageHistory(ticket_id);
    socket.emit(
      socket_events.ticket_history,
      ticketHistory.map((msg) => messagePlaceholder(msg))
    );

    // Update other support members
    const activeTickets = await model.getActiveSupportTickets(user_id);
    socket.emit(
      socket_events.ticket_list,
      activeTickets.map((c) => ticketPlaceholder(c))
    );
    socket.broadcast.to(socket_rooms.support).emit(
      socket_events.ticket_list,
      activeTickets.map((c) => ticketPlaceholder(c))
    );

    await model.updateTicketStatus(ticket_id, ticket_status.in_progress);
  } catch (error) {
    console.error('Ticket message error:', error);
    socket.emit(socket_events.error, {
      message: 'Error Picking Ticket',
    });
  }
}

async function handleSelectTicket(io, socket, ticketId) {
  try {
    const ticket = await model.getTicketById(parseInt(ticketId));
    if (!ticket) {
      throw new Error('Invalid ticket');
    }

    const ticketHistory = await model.getTicketMessageHistory(ticketId);
    socket.emit(
      socket_events.ticket_history,
      ticketHistory.map((msg) => messagePlaceholder(msg))
    );

    console.log('Socket Id:', socket.userId, 'Rooms:', socket.rooms);
  } catch (error) {
    console.error('Select ticket error:', error);
    socket.emit(socket_events.error, {
      message: 'Error selecting ticket',
    });
  }
}

// handle ticket closed
async function handleTicketClosed(io, socket, ticketId) {
  console.log('Ticket close');

  try {
    const ticket = await model.getTicketById(parseInt(ticketId));
    if (!ticket || ticket.um_status.status_name === ticket_status.resolved) {
      throw new Error('Invalid ticket or already closed');
    }

    const systemMessage = await model.addTicketMessage({
      ticketId: ticketId,
      content: 'Ticket has been closed',
      senderType: 'system',
      senderId: socket.userId,
    });

    io.to(`${socket_rooms.ticket}:${ticketId}`).emit(socket_events.ticket_message, messagePlaceholder(systemMessage));

    const updated = await model.updateTicketStatus(parseInt(ticketId), ticket_status.resolved);
    // io.to(`ticket:${ticketId}`).emit(socket_events.ticket_closed, { ticketId });

    const activeTickets = await model.getActiveSupportTickets();
    const ticketsByUser = await model.getTicketsByUserId(parseInt(updated.user_id));
    io.to(`${socket_rooms.ticket}:${updated.ticket_id}`).emit(
      socket_events.ticket_list,
      ticketsByUser.map((c) => ticketPlaceholder(c))
    );
    io.to(socket_rooms.support).emit(
      socket_events.ticket_list,
      activeTickets.map((c) => ticketPlaceholder(c))
    );
  } catch (error) {
    console.error('Close ticket error:', error);
    socket.emit(socket_events.error, {
      message: 'Error closing ticket',
    });
  }
}

// handle ticket disconnection
async function handleTicketDisconnection(io, socket) {
  try {
    if (socket.userType === 'support') {
      const user_id = parseInt(socket.userId);
      await model.disconnectSupport(user_id);
      console.log('Support Disconnected');
    } else if (socket.userType === 'user') {
      console.log('User Disconnected');
    }
  } catch (error) {
    console.error('Chat message error:', error);
    socket.emit(socket_events.error, {
      message: 'Error Disconnecting',
    });
  }
}

module.exports = {
  handleSelectTicket,
  handleAssignTicket,
  handleConnection,
  handleTicketMessage,
  handleTicketHistory,
  handleTicketClosed,
  handleTicketDisconnection,
};
