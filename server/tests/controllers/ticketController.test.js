const { describe, beforeEach, test, expect } = require('@jest/globals');
const ticketController = require('../../src/controllers/ticketController');
const ticketModel = require('../../src/models/ticketModel');
const { ticket_status } = require('../../src/lib/ws_events');

// Mock dependencies
jest.mock('../../src/models/ticketModel');

describe('Ticket Controller Tests', () => {
  let mockReq, mockRes;

  beforeEach(() => {
    mockReq = {
      body: {},
      params: {},
      user: { user_id: 1 },
      files: [],
    };

    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
      sendFile: jest.fn(),
    };

    jest.clearAllMocks();
  });

  describe('createTicket', () => {
    it('should create a ticket and return it', async () => {
      mockReq.body = { title: 'Test', description: 'Test Description', priority: 'High' };
      const mockTicket = { id: 1, title: 'Test', description: 'Test Description', priority: 'HIGH' };

      ticketModel.createTicket.mockResolvedValue(mockTicket);

      await ticketController.createTicket(mockReq, mockRes);

      expect(ticketModel.createTicket).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Test',
          description: 'Test Description',
          priority: 'HIGH',
          userId: 1,
        })
      );
      expect(mockRes.status).toHaveBeenCalledWith(201);
      expect(mockRes.json).toHaveBeenCalledWith(mockTicket);
    });

    it('should return 400 if required fields are missing', async () => {
      await ticketController.createTicket(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Missing required fields' });
    });

    it('should handle errors', async () => {
      mockReq.body = { title: 'Test', description: 'Test Description', priority: 'High' };
      ticketModel.createTicket.mockRejectedValue(new Error('DB Error'));

      await ticketController.createTicket(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Failed to create ticket' });
    });
  });

  describe('getTicketById', () => {
    it('should return a ticket by ID', async () => {
      mockReq.params.id = 1;
      const mockTicket = { id: 1, title: 'Test' };

      ticketModel.getTicketById.mockResolvedValue(mockTicket);

      await ticketController.getTicketById(mockReq, mockRes);

      expect(ticketModel.getTicketById).toHaveBeenCalledWith(1);
      expect(mockRes.json).toHaveBeenCalledWith(mockTicket);
    });

    it('should return 404 if ticket not found', async () => {
      mockReq.params.id = 1;
      ticketModel.getTicketById.mockResolvedValue(null);

      await ticketController.getTicketById(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Ticket not found' });
    });

    it('should handle errors', async () => {
      mockReq.params.id = 1;
      ticketModel.getTicketById.mockRejectedValue(new Error('DB Error'));

      await ticketController.getTicketById(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Failed to get ticket' });
    });
  });

  describe('updateTicketStatus', () => {
    it('should update ticket status', async () => {
      mockReq.params.id = 1;
      mockReq.body.status = 'Closed';
      const mockTicket = { id: 1, status: 'Closed' };

      ticketModel.updateTicketStatus.mockResolvedValue(mockTicket);

      await ticketController.updateTicketStatus(mockReq, mockRes);

      expect(ticketModel.updateTicketStatus).toHaveBeenCalledWith(1, 'Closed');
      expect(mockRes.json).toHaveBeenCalledWith(mockTicket);
    });

    it('should return 400 if status is not provided', async () => {
      await ticketController.updateTicketStatus(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Status is required' });
    });

    it('should handle errors', async () => {
      mockReq.params.id = 1;
      mockReq.body.status = 'Closed';
      ticketModel.updateTicketStatus.mockRejectedValue(new Error('DB Error'));

      await ticketController.updateTicketStatus(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Failed to update ticket status' });
    });
  });

  // Add tests for other functions like getTicketMessages, deleteTicketMessage, etc.
});
