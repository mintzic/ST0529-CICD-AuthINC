const { describe, beforeEach, it, expect } = require('@jest/globals');
const { PrismaClient } = require('@prisma/client');
const prisma = require('../../src/models/prisma');
const { getAllTickets, getTicketById, updateTicket, deleteTicket } = require('../../src/models/ticketModel');

jest.mock('../../src/models/prisma', () => ({
  um_ticket: {
    findMany: jest.fn(),
    findFirst: jest.fn(),
    update: jest.fn(),
    delete: jest.fn()
  }
}));

describe('Ticket Model', () => {
  const mockTicket = {
    ticket_id: 1,
    title: 'Test Ticket',
    description: 'Test Description',
    status_id: 1,
    um_status: { status_name: 'TICKET_OPEN' },
    client_id: { email: 'test@example.com' },
    support_id: { email: 'support@example.com' }
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getAllTickets', () => {
    it('should return all tickets successfully', async () => {
      prisma.um_ticket.findMany.mockResolvedValue([mockTicket]);
      const result = await getAllTickets();
      expect(result).toEqual([mockTicket]);
    });

    it('should throw error when database query fails', async () => {
      prisma.um_ticket.findMany.mockRejectedValue(new Error('DB error'));
      await expect(getAllTickets()).rejects.toThrow('Failed to get tickets');
    });
  });

  describe('getTicketById', () => {
    it('should return ticket by id successfully', async () => {
      prisma.um_ticket.findFirst.mockResolvedValue(mockTicket);
      const result = await getTicketById(1);
      expect(result).toEqual(mockTicket);
    });

    it('should throw error when ticket lookup fails', async () => {
      prisma.um_ticket.findFirst.mockRejectedValue(new Error('DB error'));
      await expect(getTicketById(1)).rejects.toThrow('Failed to get ticket');
    });
  });

  describe('updateTicket', () => {
    it('should update ticket successfully', async () => {
      const updateData = { title: 'Updated Title' };
      const updatedTicket = { ...mockTicket, ...updateData };
      prisma.um_ticket.update.mockResolvedValue(updatedTicket);

      const result = await updateTicket(1, updateData);
      expect(result).toEqual(updatedTicket);
    });

    it('should throw error when update fails', async () => {
      prisma.um_ticket.update.mockRejectedValue(new Error('DB error'));
      await expect(updateTicket(1, {})).rejects.toThrow('Failed to update ticket');
    });
  });

  describe('deleteTicket', () => {
    it('should delete ticket successfully', async () => {
      prisma.um_ticket.delete.mockResolvedValue(mockTicket);
      const result = await deleteTicket(1);
      expect(result).toEqual(mockTicket);
    });

    it('should throw error when delete fails', async () => {
      prisma.um_ticket.delete.mockRejectedValue(new Error('DB error'));
      await expect(deleteTicket(1)).rejects.toThrow('Failed to delete ticket');
    });
  });
});