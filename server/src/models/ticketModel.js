const prisma = require('./prisma');
const { ticket_status } = require('../lib/ws_events');
const { messagePlaceholder, chatPlaceholder, ticketPlaceholder } = require('../lib/ws_helpers');

// create ticket
async function createTicket(data) {
  try {
    const statusId = await getStatusId(ticket_status.open);
    const now = new Date();
    
    const ticket = await prisma.um_ticket.create({
      data: {
        title: data.title,
        description: data.description,
        email: data.email || '',
        priority: data.priority,
        status_id: statusId,
        user_id: data.userId,
        created_at: now,
        updated_at: now,
      },
      include: {
        um_status: true,
        client_id: true,     
        support_id: true,   
      }
    });
    
    return ticket;
  } catch (error) {
    console.error('Create ticket error:', error);
    throw new Error('Failed to create ticket');
  }
}

// get ticket by id
async function getTicketById(ticketId) {
  try {
    return await prisma.um_ticket.findUnique({
      where: { 
        ticket_id: parseInt(ticketId) 
      },
      include: {
        um_status: true,
        client_id: true,         
        support_id: true,       
        um_ticket_message: {
          include: {
            um_ticket_asset: true,
            um_user: true
          },
          orderBy: {        
            created_at: 'desc'
          }
        }
      }
    });
  } catch (error) {
    throw new Error(`Failed to get ticket: ${error.message}`);
  }
}

// get tickets by agent id
async function getTicketsByAgentId(agentId) {
  try {
    const tickets = await prisma.um_ticket.findMany({
      where: {
        assigned_to: agentId
      },
      include: {
        um_status: true,
        support_id: { 
          select: {
            user_id: true,
            email: true
          }
        },
        um_ticket_message: {
          include: {
            um_ticket_asset: true,
            um_user: true
          },
          orderBy: {
            created_at: 'desc'
          },
          take: 1
        }
      },
      orderBy: {
        created_at: 'desc'
      }
    });

    return tickets.map(ticket => ({
      ticketId: ticket.ticket_id,
      title: ticket.title,
      description: ticket.description,
      email: ticket.email,
      priority: ticket.priority,
      status: ticket.um_status?.status_name,
      assignedTo: ticket.assigned_to,
      assignedUser: ticket.support_id, 
      createdAt: ticket.created_at,
      updatedAt: ticket.updated_at,
      resolvedAt: ticket.resolved_at,
      lastMessage: ticket.um_ticket_message[0]
    }));

  } catch (error) {
    console.error('Error fetching agent tickets:', error);
    throw new Error('Failed to get agent tickets');
  }
}

// update ticket status
async function updateTicketStatus(ticketId, status) {
  try {
    const statusId = await getStatusId(status);
    const now = new Date();
    
    return await prisma.um_ticket.update({
      where: { ticket_id: parseInt(ticketId) },
      data: {
        status_id: statusId,
        updated_at: now,
        ...(status === ticket_status.resolved && { resolved_at: now })
      },
      include: {
        um_status: true,
        um_user_um_ticket_user_idToum_user: true,
        um_user_um_ticket_assigned_toToum_user: true
      }
    });
  } catch (error) {
    throw new Error(`Failed to update ticket status: ${error.message}`);
  }
}

// add ticket message
async function addTicketMessage(data) {
  try {
    return await prisma.um_ticket_message.create({
      data: {
        ticket_id: parseInt(data.ticketId),
        sender_type: data.senderType,
        sender_id: data.senderId ? parseInt(data.senderId) : null,
        content: data.content,
        socket_id: data.socketId
      },
      include: {
        um_ticket_asset: true,
        um_user: true
      }
    });
  } catch (error) {
    throw new Error(`Failed to add ticket message: ${error.message}`);
  }
}

// get ticket message history
async function getTicketMessageHistory(ticketId) {
  try {
    return await prisma.um_ticket_message.findMany({
      where: { ticket_id: parseInt(ticketId) },
      include: {
        um_ticket_asset: true,
        um_user: true
      },
      orderBy: { created_at: 'asc' }
    });
  } catch (error) {
    throw new Error(`Failed to get message history: ${error.message}`);
  }
}

// add ticket asset
async function addTicketAsset(data) {
  try {
    return await prisma.um_ticket_asset.create({
      data: {
        message_id: parseInt(data.messageId),
        file_name: data.fileName,
        file_type: data.fileType,
        file_size: parseInt(data.fileSize)
      }
    });
  } catch (error) {
    throw new Error(`Failed to add ticket asset: ${error.message}`);
  }
}

async function getStatusId(statusName) {
  try {
    const status = await prisma.um_status.findUnique({
      where: { status_name: statusName }
    });
    if (!status) throw new Error(`Status "${statusName}" not found`);
    return status.status_id;
  } catch (error) {
    throw new Error(`Failed to get status ID: ${error.message}`);
  }
}

// create ticket message
async function createTicketMessage(ticketId, senderId, content, senderType, file = null) {
  try {
    const message = await prisma.um_ticket_message.create({
      data: {
        ticket_id: ticketId,
        sender_id: senderId,
        content: content,
        sender_type: senderType
      }
    });

    if (file) {
      await prisma.um_ticket_asset.create({
        data: {
          message_id: message.message_id,
          file_name: file.name,
          file_type: file.type,
          file_size: file.size
        }
      });
    }

    return messagePlaceholder(message);
  } catch (error) {
    console.error('Error creating ticket message:', error);
    throw new Error('Failed to create ticket message');
  }
}

module.exports = {
  createTicket,
  getTicketById,
  getTicketsByAgentId,
  updateTicketStatus,
  addTicketMessage,
  getTicketMessageHistory,
  addTicketAsset,
  createTicketMessage,
};