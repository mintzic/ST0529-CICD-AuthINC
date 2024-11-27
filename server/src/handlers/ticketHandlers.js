const model = require('../models/ticketModel');
const { ticket_status, socket_rooms, socket_events } = require('../lib/ws_events');
const { messagePlaceholder, ticketPlaceholder } = require('../lib/ws_helpers');
const { console } = require('inspector');

async function fileUploadCallback(req, res) {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }
}

// handle connection
async function handleConnection(io, socket) {
  try {
    // log connection with actual values
    const actualUserType = socket.userType;

    if (actualUserType === 'support') {
      try {
        socket.join(socket_rooms.support);
        socket.join(`${socket_rooms.support}:${socket.userId}`);

        const tickets = await model.getTicketByUserId(socket.userId);
        socket.emit(socket_events.ticket_list, tickets);
        tickets.forEach((ticket) => {
          socket.join(`ticket:${ticket.ticket_id}`);
        });
      } catch (error) {
        console.error('Error fetching tickets:', error);
        io.emit('error', { message: 'Failed to get agent tickets' });
      }
    } else if (actualUserType === 'user') {
      socket.join(`${socket_rooms.user}:${socket.userId}`); // user:

      const tickets = await model.getTicketByUserId(socket.userId);
      tickets.forEach((ticket) => {
        socket.join(`ticket:${ticket.ticket_id}`);
      });
    } else if (actualUserType === 'guest') {
      socket.join(`${socket_rooms.user}:${socket.userId}`);

      const tickets = await model.getTicketByUserId(socket.userId);
      tickets.forEach((ticket) => {
        socket.join(`ticket:${ticket.ticket_id}`);
      });
    } else {
      throw new Error('Invalid user type');
    }
  } catch (error) {
    console.error('Connection handler error:', error);
    socket.emit('error', { message: 'Connection error occurred' });
  }
}

// handle ticket message
async function handleTicketMessage(io, socket, message) {
  try {
    console.log('Ticket message:', message);

    if (!message.content || !message.ticketId) {
      throw new Error('Invalid message format');
    }

    const ticketMessage = await model.addTicketMessage({
      ticketId: message.ticketId,
      content: message.content,
      senderId: socket.userId,
      senderType: socket.userType,
      file: message.file,
    });

    socket.to(`ticket:${message.ticketId}`).emit(socket_events.ticket_message, messagePlaceholder(ticketMessage));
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

// handle new ticket
async function handleNewTicket(io, socket, ticketData) {
  try {
    const ticket = await model.createTicket({
      title: ticketData.title,
      description: ticketData.description,
      email: ticketData.email,
      priority: ticketData.priority || 'MEDIUM',
      userId: socket.userId,
      status_id: ticket_status.open,
    });

    socket.join(`ticket:${ticket.ticket_id}`);

    const systemMessage = await model.addTicketMessage({
      ticketId: ticket.ticket_id,
      content: 'Ticket created successfully. Our support team will review it shortly.',
      senderType: 'system',
    });

    socket.emit(socket_events.ticket_created, ticketPlaceholder(ticket));
    socket.emit(socket_events.ticket_message, messagePlaceholder(systemMessage));

    io.to(socket_rooms.support).emit(socket_events.new_ticket, ticketPlaceholder(ticket));
  } catch (error) {
    console.error('Create ticket error:', error);
    socket.emit(socket_events.error, {
      message: 'Error creating ticket',
    });
  }
}

async function handlePickTicket(io, socket, ticketId) {
  try {
    const user_id = parseInt(socket.userId);
    const ticket_id = parseInt(ticketId);

    const ticket = await model.getTicketById(ticket_id);

    if (!ticket || ticket.user_id !== user_id) {
      throw new Error('Invalid ticket or unauthorized');
    }

    await model.assignSupportToTicket(ticket_id, user_id);

    socket.join(`ticket:${ticket_id}`);

    const ticketHistory = await model.getTicketMessageHistory(ticket_id);
    socket.emit(
      socket_events.ticket_history,
      ticketHistory.map((msg) => messagePlaceholder(msg))
    );

    // Update other support members
    const activeTickets = await model.getActiveSupportTickets(user_id);
    socket.emit(
      socket_events.active_tickets,
      activeTickets.map((c) => ticketPlaceholder(c))
    );
    socket.broadcast.to(socket_rooms.support).emit(
      socket_events.active_tickets,
      activeTickets.map((c) => ticketPlaceholder(c))
    );

    await model.updateTicketStatus(ticket_id, ticket_status.in_progress);
  } catch (error) {
    console.error('Ticket message error:', error);
    socket.emit(socket_events.error, {
      message: 'Error sending message',
    });
  }
}

// handle ticket closed
async function handleTicketClosed(io, socket, ticketId) {
  try {
    const ticket = await model.getTicketById(ticketId);
    if (!ticket || ticket.um_status.status_name === ticket_status.closed) {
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

    const updatedTicket = await model.updateTicketStatus(ticketId, ticket_status.closed);

    io.to(`ticket:${ticketId}`).emit(socket_events.ticket_message, messagePlaceholder(systemMessage));
    io.to(`ticket:${ticketId}`).emit(socket_events.ticket_closed, ticketPlaceholder(updatedTicket));
    io.to(socket_rooms.support).emit(socket_events.ticket_updated, ticketPlaceholder(updatedTicket));

    // clear room
    const room = io.in(`ticket:${ticketId}`);
    const sockets = await room.allSockets();
    sockets.forEach((socketId) => {
      const socket = io.sockets.get(socketId);
      if (socket) {
        socket.leave(`ticket:${ticketId}`);
      }
    });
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
      message: 'Error sending message',
    });
  }
}

module.exports = {
  handlePickTicket,
  handleConnection,
  handleTicketMessage,
  handleTicketHistory,
  handleNewTicket,
  handleTicketClosed,
  handleTicketDisconnection,
  fileUploadCallback,
};
