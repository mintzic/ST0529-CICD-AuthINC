const { describe, beforeEach, it, expect } = require('@jest/globals');

const mockPrismaClient = {
  um_chat: {
    findMany: jest.fn(),
  },
  um_chat_ticket: {
    count: jest.fn(),
  },
  um_status: {
    findMany: jest.fn(),
  },
  um_task: {
    groupBy: jest.fn(),
  },
  um_task_queue: {
    groupBy: jest.fn(),
  },
  $queryRaw: jest.fn(),
};

jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn(() => mockPrismaClient),
  Prisma: {
    join: jest.fn((arr) => arr.join(',')),
  },
}));

jest.mock('../../src/models/prisma', () => mockPrismaClient);
const statisticsModel = require('../../src/models/statisticsModel');

describe('Statistics Model Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getAllUserActivityByDate', () => {
    it('should return hourly activity when messages exist', async () => {
      // Mock chat data
      const mockChats = [{ chat_id: 1 }, { chat_id: 2 }];
      mockPrismaClient.um_chat.findMany.mockResolvedValue(mockChats);

      // Mock message data with exact UTC times
      const mockMessages = [
        { created_at: new Date('2024-01-01T01:00:00.000Z') },
        { created_at: new Date('2024-01-01T01:30:00.000Z') },
        { created_at: new Date('2024-01-01T02:00:00.000Z') },
      ];
      mockPrismaClient.$queryRaw.mockResolvedValue(mockMessages);

      const result = await statisticsModel.getAllUserActivityByDate(1, 1, '2024-01-01');

      expect(mockPrismaClient.um_chat.findMany).toHaveBeenCalledWith({
        where: {
          user_id: 1,
          site_id: 1,
        },
        select: {
          chat_id: true,
        },
        orderBy: {
          created_at: 'desc',
        },
      });

      expect(result).toHaveLength(24);
      const hour1Messages = result.find((h) => h.hour === '01:00').messages;
      const hour2Messages = result.find((h) => h.hour === '02:00').messages;
      expect(hour1Messages).toBe(2);
      expect(hour2Messages).toBe(1);
    });

    it('should return empty hourly data when no chats exist', async () => {
      mockPrismaClient.um_chat.findMany.mockResolvedValue([]);

      const result = await statisticsModel.getAllUserActivityByDate(1, 1, '2024-01-01');

      expect(result).toHaveLength(24);
      expect(result.every((hour) => hour.messages === 0)).toBe(true);
    });
  });

  describe('getUserActivityByDateRange', () => {
    it('should return empty array when no chats exist', async () => {
      mockPrismaClient.um_chat.findMany.mockResolvedValue([]);

      const result = await statisticsModel.getUserActivityByDateRange(1, 1, '2024-01-01', '2024-01-03');

      expect(result).toEqual([]);
    });

    it('should return daily activity when messages exist', async () => {
      const mockChats = [{ chat_id: 1 }];
      mockPrismaClient.um_chat.findMany.mockResolvedValue(mockChats);

      const mockMessages = [
        { created_at: new Date('2024-01-01T10:00:00Z') },
        { created_at: new Date('2024-01-02T15:00:00Z') },
      ];
      mockPrismaClient.$queryRaw.mockResolvedValue(mockMessages);

      const result = await statisticsModel.getUserActivityByDateRange(1, 1, '2024-01-01', '2024-01-03');

      expect(result.length).toBe(3);
      expect(result.find((r) => r.date === '2024-01-01').messages).toBe(1);
      expect(result.find((r) => r.date === '2024-01-02').messages).toBe(1);
      expect(result.find((r) => r.date === '2024-01-03').messages).toBe(0);
    });
  });

  describe('getAllTickets', () => {
    it('should return ticket count for user', async () => {
      const mockChats = [{ chat_id: 1 }, { chat_id: 2 }];
      mockPrismaClient.um_chat.findMany.mockResolvedValue(mockChats);
      mockPrismaClient.um_chat_ticket.count.mockResolvedValue(5);

      const result = await statisticsModel.getAllTickets(1, 1);

      expect(mockPrismaClient.um_chat.findMany).toHaveBeenCalledWith({
        where: {
          user_id: 1,
          site_id: 1,
        },
        select: {
          chat_id: true,
        },
        orderBy: {
          created_at: 'desc',
        },
      });

      expect(mockPrismaClient.um_chat_ticket.count).toHaveBeenCalledWith({
        where: {
          chat_id: { in: [1, 2] },
        },
      });

      expect(result).toBe(5);
    });
  });

  describe('getDailyTask', () => {
    it('should return daily task statistics by status', async () => {
      const mockTaskStats = [
        { status_id: 6, _count: 2 },
        { status_id: 7, _count: 3 },
        { status_id: 8, _count: 1 },
      ];

      mockPrismaClient.um_task_queue.groupBy.mockResolvedValue(mockTaskStats);

      const result = await statisticsModel.getDailyTask('2024-01-01');

      expect(result).toHaveLength(3);
      const processingTask = result.find((r) => r.status === 'Processing');
      const completedTask = result.find((r) => r.status === 'Completed');
      const failedTask = result.find((r) => r.status === 'Failed');

      expect(processingTask.count).toBe(2);
      expect(completedTask.count).toBe(3);
      expect(failedTask.count).toBe(1);
    });

    it('should return zero counts when no tasks exist', async () => {
      mockPrismaClient.um_task_queue.groupBy.mockResolvedValue([]);

      const result = await statisticsModel.getDailyTask('2024-01-01');

      expect(result).toHaveLength(3);
      expect(result.find((r) => r.status === 'Processing').count).toBe(0);
      expect(result.find((r) => r.status === 'Completed').count).toBe(0);
      expect(result.find((r) => r.status === 'Failed').count).toBe(0);
    });

    // it('should handle database errors', async () => {
    //   mockPrismaClient.um_task_queue.groupBy.mockRejectedValue(new Error('Database error'));

    //   try {
    //     await statisticsModel.getDailyTask('2024-01-01');
    //   } catch (error) {
    //     expect(error.message).toBe('Failed to get daily task statistics: Database error');
    //   }
    // });
  });

  describe('getAllTasksQueue', () => {
    it('should return task queue statistics', async () => {
      const mockStatusData = [
        {
          status_name: 'Processing',
          um_task_queue: [
            { updated_at: new Date('2024-01-01T10:00:00Z') },
            { updated_at: new Date('2024-01-01T11:00:00Z') },
          ],
        },
        {
          status_name: 'Completed',
          um_task_queue: [{ updated_at: new Date('2024-01-01T12:00:00Z') }],
        },
      ];

      mockPrismaClient.um_status.findMany.mockResolvedValue(mockStatusData);

      const result = await statisticsModel.getAllTasksQueue('2024-01-01', '2024-01-02');

      expect(result).toHaveLength(2); // Two days in range
      expect(result[0].Processing).toBe(2);
      expect(result[0].Completed).toBe(1);
      expect(result[0].Failed).toBe(0);
    });
  });
});
