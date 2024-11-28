const prisma = require('./prisma');
const { ticket_status } = require('../lib/ws_events');
const { getOrCreateStatus } = require('../lib/cr_status');

// create ticket
module.exports.createTicket = async function (data) {
  try {
    const statusId = await getStatusId(ticket_status.open);
    const now = new Date();

    const ticket = await prisma.um_ticket.create({
      data: {
        ticket_uuid: data.ticket_uuid,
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
      },
    });

    return ticket;
  } catch (error) {
    console.error('Create ticket error:', error);
    throw new Error('Failed to create ticket');
  }
};

// get ticket by id
module.exports.getTicketById = async function (ticketId) {
  try {
    return await prisma.um_ticket.findFirst({
      where: {
        ticket_uuid: ticketId,
      },
      include: {
        um_ticket_message: {
          include: {
            um_ticket_asset: true,
          },
        },
      },
    });
  } catch (error) {
    throw new Error(`Failed to get ticket: ${error.message}`);
  }
};

// get tickets by user id
module.exports.getTicketByUserId = async function (userId) {
  try {
    const user = !isNaN(userId) ? parseInt(userId) : null;
    const socket = typeof userId === 'string' ? userId : null;

    const tickets = await prisma.um_ticket.findMany({
      where: {
        ...(user && { user_id: user }),
        ...(socket && { socket_id: socket }),
      },
      include: {
        um_ticket_message: true,
      },
    });

    return tickets;
  } catch (error) {
    console.error('Error fetching tickets:', error);
    throw new Error('Failed to get agent tickets');
  }
};

// update ticket status
module.exports.updateTicketStatus = async function (ticketId, status) {
  try {
    const statusId = await getStatusId(status);
    const now = new Date();

    return await prisma.um_ticket.update({
      where: { ticket_id: parseInt(ticketId) },
      data: {
        status_id: statusId,
        updated_at: now,
        ...(status === ticket_status.resolved && { resolved_at: now }),
      },
      include: {
        um_status: true,
        um_user_um_ticket_user_idToum_user: true,
        um_user_um_ticket_assigned_toToum_user: true,
      },
    });
  } catch (error) {
    throw new Error(`Failed to update ticket status: ${error.message}`);
  }
};

// add ticket message
module.exports.addTicketMessage = async function ({ ticketId, senderId, content, senderType }) {
  try {
    return await prisma.um_ticket_message.create({
      data: {
        ticket_id: ticketId,
        sender_type: senderType,
        sender_id: senderId,
        content: content,
      },
      include: {
        um_ticket_asset: true,
      },
    });
  } catch (error) {
    throw new Error(`Failed to add ticket message: ${error.message}`);
  }
};

// get ticket message history
module.exports.getTicketMessageHistory = async function (ticketId) {
  try {
    return await prisma.um_ticket_message.findMany({
      where: { ticket_id: parseInt(ticketId) },
      include: {
        um_ticket_asset: true,
        um_user: true,
      },
      orderBy: { created_at: 'asc' },
    });
  } catch (error) {
    throw new Error(`Failed to get message history: ${error.message}`);
  }
};

// add ticket asset
module.exports.addTicketAsset = async function ({ contentId, fileName, fileType, fileSize, filePath }) {
  try {
    return await prisma.um_ticket_asset.create({
      data: {
        message_id: contentId,
        file_name: fileName,
        file_type: fileType,
        file_size: fileSize,
        path: filePath,
      },
    });
  } catch (error) {
    throw new Error(`Failed to add ticket asset: ${error.message}`);
  }
};

async function getStatusId(statusName) {
  try {
    const status = await prisma.um_status.findUnique({
      where: { status_name: statusName },
    });
    if (!status) throw new Error(`Status "${statusName}" not found`);
    return status.status_id;
  } catch (error) {
    throw new Error(`Failed to get status ID: ${error.message}`);
  }
}

// create ticket message
module.exports.createTicketMessage = async function (ticketId, senderId, content, senderType, file = null) {
  try {
    const message = await prisma.um_ticket_message.create({
      data: {
        ticket_id: ticketId,
        sender_id: senderId,
        content: content,
        sender_type: senderType,
      },
    });

    if (file) {
      await prisma.um_ticket_asset.create({
        data: {
          message_id: message.message_id,
          file_name: file.name,
          file_type: file.type,
          file_size: file.size,
        },
      });
    }

    return message;
  } catch (error) {
    console.error('Error creating ticket message:', error);
    throw new Error('Failed to create ticket message');
  }
};

module.exports.getActiveSupportTickets = async function (user_id) {
  try {
    const status = await getOrCreateStatus(ticket_status.open);
    let userTickets = [];

    if (user_id) {
      userTickets = await prisma.um_ticket.findMany({
        where: {
          assigned_to: user_id,
        },
        include: {
          um_status: true,
          um_ticket_message: {
            orderBy: {
              created_at: 'desc',
            },
            include: {
              um_ticket_asset: true,
            },
            take: 1,
          },
        },
      });
    }

    const openTickets = await prisma.um_ticket.findMany({
      where: {
        status_id: status?.status_id,
      },
      include: {
        um_status: true,
        um_ticket_message: {
          orderBy: {
            created_at: 'desc',
          },
          include: {
            um_ticket_asset: true,
          },
          take: 1,
        },
      },
    });

    return [...userTickets, ...openTickets];
  } catch (error) {
    console.error('Error fetching active support tickets:', error);
  }
};

module.exports.disconnectSupport = async function (user_id) {
  try {
    const status = await getOrCreateStatus(ticket_status.open);

    await prisma.um_chat.updateMany({
      where: {
        support_id: user_id,
      },
      data: {
        support_id: null,
        status_id: status?.status_id,
      },
    });
  } catch (error) {
    console.error('Error disconnectSupport: ', error);
    throw error;
  }
};

// ==============================================
//                 REST API 
//================================================
module.exports.getAllTickets = async function () {
  try {
    return await prisma.um_ticket.findMany({
      include: {
        um_status: true,
        client_id: true,
        support_id: true,
      },
    });
  } catch (error) {
    console.error('Error fetching tickets:', error);
    throw new Error('Failed to get tickets');
  }
};

module.exports.getTicketById = async function (ticketId) {
  try {
    return await prisma.um_ticket.findFirst({
      where: {
        ticket_id: ticketId,
      },
      include: {
        um_status: true,
        client_id: true,
        support_id: true,
      },
    });
  } catch (error) {
    console.error('Error fetching ticket:', error);
    throw new Error('Failed to get ticket');
  }
};

module.exports.updateTicket = async function (ticketId, data) {
  try {
    return await prisma.um_ticket.update({
      where: {
        ticket_id: ticketId,
      },
      data: {
        ...data,
        updated_at: new Date(),
      },
    });
  } catch (error) {
    console.error('Error updating ticket:', error);
    throw new Error('Failed to update ticket');
  }
};

module.exports.deleteTicket = async function (ticketId) {
  try {
    return await prisma.um_ticket.delete({
      where: {
        ticket_id: ticketId,
      },
    });
  } catch (error) {
    console.error('Error deleting ticket:', error);
    throw new Error('Failed to delete ticket');
  }
};