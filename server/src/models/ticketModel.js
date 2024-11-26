const prisma = require('../models/prisma');
// const { TICKET_STATUS } = require('../lib/ws_events');
// const { getOrCreateStatus } = require('../lib/cr_status');

// module.exports.getAllTickets = async () => {
//   try {
//     const tickets = await prisma.um_chat_ticket.findMany({
//       include: {
//         um_chat: true,
//         um_user: true,
//         um_status: true,
//       },
//     });

//     return tickets;
//   } catch (error) {
//     console.error(error);
//     throw new Error('Error retrieving tickets');
//   }
// };

// module.exports.getActiveTickets = async () => {
//   try {
//     const status = await getOrCreateStatus(TICKET_STATUS.OPEN);

//     const activeTickets = await prisma.um_chat_ticket.findMany({
//       where: {
//         status_id: status?.status_id,
//       },
//       include: {
//         um_chat: true,
//         um_user: true,
//         um_status: true,
//       },
//     });

//     return activeTickets;
//   } catch (error) {
//     console.error(`Error in retrieving active tickets: ${error}`);
//     throw new Error(`Failed to retrieve active tickets`);
//   }
// };

// // module.exports.getUniqueTicket = async (ticket_id) => {
// //   try {
// //     return await prisma.um_chat_ticket.findUnique({
// //       where: { ticket_id: Number(ticket_id) },
// //       include: {
// //         chat: true,
// //         assignee: true,
// //         um_status: true,
// //       },
// //     });
// //   } catch (error) {
// //     console.error(`Error in retrieving ticket ID (${ticket_id}): ${error}`);
// //     throw new Error(`Failed to retrieve ticket`);
// //   }
// // };

// module.exports.createTicket = async ({ ticket_uuid, chat_id, email, title, description, priority, status_name }) => {
//   try {
//     const status = await getOrCreateStatus(status_name);

//     const ticket = await prisma.um_chat_ticket.create({
//       data: {
//         ticket_uuid,
//         chat_id,
//         email,
//         title,
//         description,
//         priority,
//         status_id: status?.status_id,
//       },
//     });

//     return ticket;
//   } catch (error) {
//     console.error('Detailed error in creating ticket:', error);
//     throw new Error('Failed to create ticket');
//   }
// };

// module.exports.updateTicket = async (ticket_id, data) => {
//   try {
//     return await prisma.um_chat_ticket.update({
//       where: { ticket_id: Number(ticket_id) },
//       data,
//     });
//   } catch (error) {
//     console.error(`Error in updating ticket: ${error}`);
//     throw new Error(`Failed to update ticket`);
//   }
// };

// module.exports.deleteTicket = async (ticket_id) => {
//   try {
//     return await prisma.um_chat_ticket.delete({
//       where: { ticket_id: Number(ticket_id) },
//     });
//   } catch (error) {
//     console.error(`Error in deleting ticket: ${error}`);
//     throw new Error(`Failed to delete ticket`);
//   }
// };

module.exports.createTicket = async (data) => {
  try {
    const now = new Date().toISOString();
    const newTicket = await prisma.um_ticket.create({
      data: {
        title: data.title,
        description: data.description,
        priority: data.priority,
        user_id: data.userId,
        assigned_to: data.assignedTo,
        status_id: 1,
        created_at: now,
        updated_at: now
      }
    });
    return newTicket;
  } catch (error) {
    console.error(`Error in creating ticket: ${error}`);
  }
};

module.exports.getTicketById = async (ticketId) => {
  try {
    return await prisma.um_ticket.findUnique({
      where: { ticket_id: parseInt(ticketId) },
      include: {
        um_status: true,
        um_user_um_ticket_user_idToum_user: true,
        um_user_um_ticket_assigned_toToum_user: true
      }
    });
  } catch (error) {
    throw new Error(`Failed to get ticket by ID: ${error.message}`);
  }
};

module.exports.getTicketsByAgentId = async (agentId) => {
  try {
    return await prisma.um_ticket.findMany({
      where: { assigned_to: parseInt(agentId) },
      include: {
        um_status: true,
        um_ticket_message: {
          include: { um_ticket_asset: true, um_user: true },
          orderBy: { created_at: 'desc' },
          take: 1
        }
      },
      orderBy: { created_at: 'desc' }
    });
  } catch (error) {
    throw new Error(`Failed to get tickets by agent ID: ${error.message}`);
  }
};

module.exports.updateTicketStatus = async (ticketId, status) => {
  try {
    const statusId = await getStatusId(status);
    const now = new Date();
    return await prisma.um_ticket.update({
      where: { ticket_id: parseInt(ticketId) },
      data: {
        status_id: statusId,
        updated_at: now,
        ...(status === TICKET_STATUS.RESOLVED && { resolved_at: now })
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
};

module.exports.addTicketMessage = async (data) => {
  try {
    return await prisma.um_ticket.create({
      data: {
        ticket_id: parseInt(data.ticketId),
        sender_type: data.senderType,
        sender_id: data.senderId,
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
};

module.exports.getTicketMessageHistory = async (ticketId) => {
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
    throw new Error(`Failed to get ticket message history: ${error.message}`);
  }
};

module.exports.addTicketAsset = async (data) => {
  try {
    return await prisma.um_ticket_asset.create({
      data: {
        message_id: data.messageId,
        file_name: data.fileName,
        file_type: data.fileType,
        file_size: data.fileSize
      }
    });
  } catch (error) {
    throw new Error(`Failed to add ticket asset: ${error.message}`);
  }
};

const getStatusId = async (statusName) => {
  try {
    const status = await prisma.um_status.findUnique({
      where: { status_name: statusName }
    });
    return status.status_id;
  } catch (error) {
    throw new Error(`Failed to get status ID: ${error.message}`);
  }
};
