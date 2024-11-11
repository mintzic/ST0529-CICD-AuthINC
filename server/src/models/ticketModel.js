// ticketModel.js
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

module.exports.getAllTickets = async () => {
  try {
    return await prisma.um_chat_ticket.findMany({
      include: {
        chat: true,
        assignee: true,
        um_status: true,
      },
    });
  } catch (error) {
    console.error(`Error in retrieving all tickets: ${error}`);
    throw new Error(`Failed to retrieve all tickets`);
  }
};

module.exports.getUniqueTicket = async (ticket_id) => {
  try {
    return await prisma.um_chat_ticket.findUnique({
      where: { ticket_id: Number(ticket_id) },
      include: {
        chat: true,
        assignee: true,
        um_status: true,
      },
    });
  } catch (error) {
    console.error(`Error in retrieving ticket ID (${ticket_id}): ${error}`);
    throw new Error(`Failed to retrieve ticket`);
  }
};

module.exports.createTicket = async (data) => {
  try {
    return await prisma.um_chat_ticket.create({
      data,
    });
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