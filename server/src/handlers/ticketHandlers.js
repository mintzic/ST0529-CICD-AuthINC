const model = require('../models/ticketModel');
const { ticket_status, socket_rooms, socket_events } = require('../lib/ws_events');
const { messagePlaceholder, ticketPlaceholder } = require('../lib/ws_helpers');

// handle connection
async function handleConnection(io, userType, userId, siteId) {
  try {
    // log connection with actual values
    const actualUserType = userType?.userType || userType;
    
    if (actualUserType === 'support') {
      try {
        const tickets = await model.getTicketsByAgentId(userId);
        io.emit(socket_events.tickets_list, { tickets });
      } catch (error) {
        console.error('Error fetching tickets:', error);
        io.emit('error', { message: 'Failed to get agent tickets' });
      }
    }

    // handle ticket messages
    io.on(socket_events.ticket_message, async (data) => {
      try {
        const message = await model.createTicketMessage(
          data.ticketId,
          userId,
          data.content,
          actualUserType,
          data.file
        );
        
        // broadcast the transformed message to all clients
        io.emit(socket_events.ticket_message, {
          message,
          ticketId: data.ticketId
        });
        
      } catch (error) {
        console.error('Message error:', error);
        io.emit('error', { message: 'Failed to send message' });
      }
    });

    // handle disconnection
    io.on('disconnect', () => {
      console.log(`Client disconnected: ${userId}, User Type: ${actualUserType}`);
    });

  } catch (error) {
    console.error('Connection handler error:', error);
    if (io.emit) {
      io.emit('error', { message: 'Connection error occurred' });
    }
  }
}

// handle ticket message
async function handleTicketMessage(namespace, socket, message) {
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

    namespace.to(`ticket:${message.ticketId}`).emit(socket_events.ticket_message, messagePlaceholder(ticketMessage));

    const ticket = await model.getTicketById(message.ticketId);
    if (ticket.um_status.status_name === ticket_status.resolved && socket.userType !== 'support') {
      const updatedTicket = await model.updateTicketStatus(message.ticketId, ticket_status.in_progress);
      namespace.to(`ticket:${message.ticketId}`).emit(socket_events.ticket_updated, ticketPlaceholder(updatedTicket));
    }
  } catch (error) {
    console.error('Ticket message error:', error);
    socket.emit(socket_events.error, {
      message: 'Error sending ticket message',
    });
  }
}

// handle ticket history
async function handleTicketHistory(namespace, socket, ticketId) {
  try {
    const ticket = await model.getTicketById(ticketId);
    if (!ticket) {
      throw new Error('Ticket not found');
    }

    if (socket.userType !== 'support' && socket.userId !== ticket.user_id) {
      throw new Error('Unauthorized to view ticket history');
    }

    socket.join(`ticket:${ticketId}`);

    const messageHistory = await model.getTicketMessageHistory(ticketId);
    socket.emit(
      socket_events.ticket_history,
      messageHistory.map(msg => messagePlaceholder(msg))
    );
    
    socket.emit(socket_events.ticket_details, ticketPlaceholder(ticket));
  } catch (error) {
    console.error('Ticket history error:', error);
    socket.emit(socket_events.error, {
      message: 'Error retrieving ticket history',
    });
  }
}

// handle new ticket
async function handleNewTicket(namespace, socket, ticketData) {
  try {
    const ticket = await model.createTicket({
      title: ticketData.title,
      description: ticketData.description,
      email: ticketData.email,
      priority: ticketData.priority || 'MEDIUM',
      userId: socket.userId,
      status_id: ticket_status.open
    });

    socket.join(`ticket:${ticket.ticket_id}`);

    const systemMessage = await model.addTicketMessage({
      ticketId: ticket.ticket_id,
      content: 'Ticket created successfully. Our support team will review it shortly.',
      senderType: 'system'
    });

    socket.emit(socket_events.ticket_created, ticketPlaceholder(ticket));
    socket.emit(socket_events.ticket_message, messagePlaceholder(systemMessage));

    namespace.to(socket_rooms.support).emit(socket_events.new_ticket, ticketPlaceholder(ticket));
  } catch (error) {
    console.error('Create ticket error:', error);
    socket.emit(socket_events.error, {
      message: 'Error creating ticket',
    });
  }
}

// handle ticket closed
async function handleTicketClosed(namespace, socket, ticketId) {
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
      senderType: 'system'
    });

    const updatedTicket = await model.updateTicketStatus(ticketId, ticket_status.closed);

    namespace.to(`ticket:${ticketId}`).emit(socket_events.ticket_message, messagePlaceholder(systemMessage));
    namespace.to(`ticket:${ticketId}`).emit(socket_events.ticket_closed, ticketPlaceholder(updatedTicket));
    namespace.to(socket_rooms.support).emit(socket_events.ticket_updated, ticketPlaceholder(updatedTicket));

    // clear room
    const room = namespace.in(`ticket:${ticketId}`);
    const sockets = await room.allSockets();
    sockets.forEach(socketId => {
      const socket = namespace.sockets.get(socketId);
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
async function handleTicketDisconnection(namespace, socket) {
  try {
    if (socket.userType === 'support') {
      const assignedTickets = await model.getTicketsByAgentId(socket.userId);
      for (const ticket of assignedTickets) {
        if (ticket.um_status.status_name === ticket_status.in_progress) {
          const updatedTicket = await model.updateTicketStatus(ticket.ticket_id, ticket_status.open);
          namespace.to(socket_rooms.support).emit(socket_events.ticket_updated, ticketPlaceholder(updatedTicket));
        }
      }
    }

    // leave all ticket rooms
    for (const room of socket.rooms) {
      if (room.startsWith('ticket:')) {
        socket.leave(room);
      }
    }
  } catch (error) {
    console.error('Ticket disconnect error:', error);
  }
}

module.exports = {
  handleConnection,
  handleTicketMessage,
  handleTicketHistory,
  handleNewTicket,
  handleTicketClosed,
  handleTicketDisconnection
};