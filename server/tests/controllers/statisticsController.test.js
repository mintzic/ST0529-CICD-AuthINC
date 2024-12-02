const { describe, beforeEach, it, expect } = require('@jest/globals');
const statisticsController = require('../../src/controllers/statisticsController');
const statisticsModel = require('../../src/models/statisticsModel');
const logger = require('../../src/logger.js');

// Mock the statisticsModel and logger
jest.mock('../../src/models/statisticsModel');
jest.mock('../../src/logger.js', () => ({
  warning: jest.fn(),
  error: jest.fn(),
}));

describe('Statistics Controller Tests', () => {
  let mockReq, mockRes;

  beforeEach(() => {
    jest.clearAllMocks();
    mockReq = {
      query: {},
      body: {},
      headers: {},
      method: 'GET',
      originalUrl: '/api/statistics',
      ip: '127.0.0.1',
    };
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
  });

  describe('getAllUserActivityByDate', () => {
    it('should return user activity for a specific date', async () => {
      mockReq.query.date = '2024-01-01';
      const mockResult = [
        { hour: '01:00', messages: 2 },
        { hour: '02:00', messages: 1 },
      ];
      statisticsModel.getAllUserActivityByDate.mockResolvedValue(mockResult);

      await statisticsController.getAllUserActivityByDate(mockReq, mockRes);

      expect(statisticsModel.getAllUserActivityByDate).toHaveBeenCalledWith(3, 1, '2024-01-01');
      expect(mockRes.json).toHaveBeenCalledWith(mockResult);
    });

    // it('should handle errors', async () => {
    //   const mockError = new Error('Database error');
    //   statisticsModel.getAllUserActivityByDate.mockRejectedValue(mockError);

    //   await statisticsController.getAllUserActivityByDate(mockReq, mockRes);

    //   expect(logger.error).toHaveBeenCalled();
    //   expect(mockRes.status).toHaveBeenCalledWith(500);
    //   expect(mockRes.json).toHaveBeenCalledWith({ error: mockError.message });
    // });
  });

  describe('getUserActivityByDateRange', () => {
    it('should return user activity for a date range', async () => {
      mockReq.query.startDate = '2024-01-01';
      mockReq.query.endDate = '2024-01-03';
      const mockResult = [
        { date: '2024-01-01', messages: 1 },
        { date: '2024-01-02', messages: 1 },
      ];
      statisticsModel.getUserActivityByDateRange.mockResolvedValue(mockResult);

      await statisticsController.getUserActivityByDateRange(mockReq, mockRes);

      expect(statisticsModel.getUserActivityByDateRange).toHaveBeenCalledWith(3, 1, '2024-01-01', '2024-01-03');
      expect(mockRes.json).toHaveBeenCalledWith(mockResult);
    });

    // it('should handle missing dates', async () => {
    //   await statisticsController.getUserActivityByDateRange(mockReq, mockRes);

    //   expect(logger.warning).toHaveBeenCalled();
    //   expect(mockRes.status).toHaveBeenCalledWith(400);
    //   expect(mockRes.json).toHaveBeenCalledWith({ error: 'Start date and end date are required' });
    // });
  });
});
