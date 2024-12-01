const prisma = require('./prisma');
const { ticket_status } = require('../lib/ws_events');
const { getOrCreateStatus } = require('../lib/cr_status');

// create ticket
module.exports.createTicket = async function (data) {
  try {
    const statusId = await getOrCreateStatus(ticket_status.open);

    const ticket = await prisma.um_ticket.create({
      data: {
        ticket_uuid: data.ticket_uuid,
        title: data.title,
        description: data.description,
        email: data.email || '',
        priority: data.priority,
        status_id: statusId.status_id,
        user_id: data.userId,
        socket_id: data.socketId,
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
        ticket_id: ticketId,
      },
      include: {
        um_status: true,
      },
    });
  } catch (error) {
    throw new Error(`Failed to get ticket: ${error.message}`);
  }
};

// get tickets by user id
module.exports.getTicketsByUserId = async function (userId) {
  try {
    const tickets = await prisma.um_ticket.findMany({
      where: {
        user_id: userId,
      },
      include: {
        um_status: true,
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
    const statusId = await getOrCreateStatus(status);

    return await prisma.um_ticket.update({
      where: { ticket_id: ticketId },
      data: {
        status_id: statusId.status_id,
        resolved_at: new Date().toISOString(),
      },
    });
  } catch (error) {
    throw new Error(`Failed to update ticket status: ${error.message}`);
  }
};

module.exports.getTicketMessageById = async function (id) {
  try {
    return await prisma.um_ticket_message.findFirst({
      where: {
        message_id: id,
      },
      include: {
        um_ticket_asset: true,
      },
    });
  } catch (error) {
    throw new Error(`Failed to get ticket message: ${error.message}`);
  }
};

// Socket-related models
module.exports.addTicketMessage = async function ({ ticketId, senderId, content, senderType, file }) {
  try {
    const message = await prisma.um_ticket_message.create({
      data: {
        ticket_id: ticketId,
        sender_type: senderType,
        sender_id: senderId,
        content: content,
      },
    });

    // If files exist, create assets for them
    if (file) {
      await prisma.um_ticket_asset.create({
        data: {
          message_id: message.message_id,
          file_name: file.name,
          file_type: file.type,
          file_size: file.size,
          metadata: file.metaData,
          path: file.path,
        },
      });

      return await prisma.um_ticket_message.findUnique({
        where: { message_id: message.message_id },
        include: {
          um_ticket_asset: true,
        },
      });
    }

    return message;
  } catch (error) {
    throw new Error(`Failed to add ticket message: ${error.message}`);
  }
};

module.exports.assignSupportToTicket = async function (ticketId, supportId) {
  try {
    const status = await getOrCreateStatus(ticket_status.in_progress);

    return await prisma.um_ticket.update({
      where: { ticket_id: ticketId },
      data: {
        assigned_to: supportId,
        status_id: status.status_id,
      },
    });
  } catch (error) {
    throw new Error(`Failed to assign support to ticket: ${error.message}`);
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
module.exports.addTicketAsset = async function ({ contentId, fileName, fileType, fileSize, filePath, metaData }) {
  try {
    return await prisma.um_ticket_asset.create({
      data: {
        message_id: contentId,
        file_name: fileName,
        file_type: fileType,
        file_size: fileSize,
        path: filePath,
        metadata: metaData,
      },
    });
  } catch (error) {
    throw new Error(`Failed to add ticket asset: ${error.message}`);
  }
};

module.exports.getTicketAssetById = async function (id) {
  try {
    return await prisma.um_ticket_asset.findFirst({
      where: {
        asset_id: id,
      },
    });
  } catch (error) {
    throw new Error(`Failed to get ticket asset by id: ${error.message}`);
  }
};

module.exports.deleteTicketAsset = async function (id) {
  try {
    return await prisma.um_ticket_asset.delete({
      where: {
        asset_id: id,
      },
    });
  } catch (error) {
    throw new Error(`Fail to delete ticket asset: ${error.message}`);
  }
};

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

/**
 * This function is used to get all active support tickets
 * For support only
 * @param {*} user_id
 * @returns
 */
module.exports.getActiveSupportTickets = async function (user_id) {
  try {
    let userTickets = [];

    const resolved = await getOrCreateStatus(ticket_status.resolved);

    if (user_id) {
      userTickets = await prisma.um_ticket.findMany({
        where: {
          assigned_to: user_id,
          NOT: {
            status_id: resolved.status_id,
          },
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

    const AllTickets = await prisma.um_ticket.findMany({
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

    return [...userTickets, ...AllTickets];
  } catch (error) {
    console.error('Error fetching active support tickets:', error);
  }
};

module.exports.disconnectSupport = async function (user_id) {
  try {
    // Get the status objects for 'open' and 'resolved'
    const openStatus = await getOrCreateStatus(ticket_status.open);
    const resolvedStatus = await getOrCreateStatus(ticket_status.resolved);

    if (!openStatus || !resolvedStatus) {
      throw new Error('Failed to retrieve ticket statuses.');
    }

    // Check if there are any tickets assigned to the user that are not resolved
    const unresolvedTickets = await prisma.um_ticket.findMany({
      where: {
        assigned_to: user_id,
        status_id: {
          not: resolvedStatus.status_id,
        },
      },
    });

    if (unresolvedTickets.length === 0) {
      console.log('No unresolved tickets found for user:', user_id);
      return;
    }

    const updateResult = await prisma.um_ticket.updateMany({
      where: {
        assigned_to: user_id,
        status_id: {
          not: resolvedStatus.status_id,
        },
      },
      data: {
        assigned_to: null,
        status_id: openStatus.status_id,
      },
    });

    console.log('Updated Tickets:', updateResult.count);
  } catch (error) {
    console.error('Error disconnectSupport: ', error.stack || error);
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
