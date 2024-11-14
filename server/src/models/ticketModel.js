const prisma = require('../models/prisma');
const { TICKET_STATUS } = require('../lib/ws_events');
const { getOrCreateStatus } = require('../lib/cr_status');

module.exports.getAllTickets = async () => {
  try {
    return await prisma.um_chat_ticket.findMany({
      include: {
        um_chat: true,
        um_user: true,
        um_status: true,
      },
    });
  } catch (error) {
    console.error(`Error in retrieving all tickets: ${error}`);
    throw new Error(`Failed to retrieve all tickets`);
  }
};

module.exports.getActiveTickets = async () => {
  try {
    const status = await getOrCreateStatus(TICKET_STATUS.OPEN);

    const activeTickets = await prisma.um_chat_ticket.findMany({
      where: {
        status_id: status?.status_id,
      },
      include: {
        um_chat: true,
        um_user: true,
        um_status: true,
      },
    });

    return activeTickets;
  } catch (error) {
    console.error(`Error in retrieving active tickets: ${error}`);
    throw new Error(`Failed to retrieve active tickets`);
  }
};

// module.exports.getUniqueTicket = async (ticket_id) => {
//   try {
//     return await prisma.um_chat_ticket.findUnique({
//       where: { ticket_id: Number(ticket_id) },
//       include: {
//         chat: true,
//         assignee: true,
//         um_status: true,
//       },
//     });
//   } catch (error) {
//     console.error(`Error in retrieving ticket ID (${ticket_id}): ${error}`);
//     throw new Error(`Failed to retrieve ticket`);
//   }
// };

module.exports.createTicket = async ({ ticket_uuid, chat_id, email, title, description, priority, status_name }) => {
  try {
    const status = await getOrCreateStatus(status_name);

    const ticket = await prisma.um_chat_ticket.create({
      data: {
        ticket_uuid: ticket_uuid,
        chat_id: chat_id,
        email: email,
        title: title,
        description: description,
        priority: priority,
        status_id: status?.status_id,
      },
    });

    return ticket;
  } catch (error) {
    console.error(`Error in creating ticket: ${error}`);
    throw new Error(`Failed to create ticket`);
  }
};

module.exports.updateTicket = async (ticket_id, data) => {
  try {
    return await prisma.um_chat_ticket.update({
      where: { ticket_id: Number(ticket_id) },
      data,
    });
  } catch (error) {
    console.error(`Error in updating ticket: ${error}`);
    throw new Error(`Failed to update ticket`);
  }
};

module.exports.deleteTicket = async (ticket_id) => {
  try {
    return await prisma.um_chat_ticket.delete({
      where: { ticket_id: Number(ticket_id) },
    });
  } catch (error) {
    console.error(`Error in deleting ticket: ${error}`);
    throw new Error(`Failed to delete ticket`);
  }
};
