const { describe, beforeEach, it, expect } = require('@jest/globals');
const { PrismaClient } = require('@prisma/client');
const statisticsModel = require('../../src/models/statisticsModel');

jest.mock('@prisma/client');

let mockPrismaClient;

beforeEach(() => {
  jest.clearAllMocks();

  mockPrismaClient = {
    um_chat: {
      findMany: jest.fn(),
    },
    um_chat_message: {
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

  PrismaClient.mockImplementation(() => mockPrismaClient);
});

describe('getAllUserActivityByDate', () => {
  it('should return hourly data with no messages when no chats found', async () => {
    mockPrismaClient.um_chat.findMany.mockResolvedValue([]);

    const result = await statisticsModel.getAllUserActivityByDate(1, 1, '2024-01-01');

    expect(result).toHaveLength(24);
    result.forEach((entry) => {
      expect(entry).toEqual({
        date: '2024-01-01',
        hour: expect.stringMatching(/^\d{2}:00$/),
        messageCount: 0,
        totalChats: 0,
      });
    });
  });

  describe('getUserActivityByDateRange', () => {
    it('should return empty array when no chats found', async () => {
      mockPrismaClient.um_chat.findMany.mockResolvedValue([]);

      const result = await statisticsModel.getUserActivityByDateRange(1, 1, '2024-01-01', '2024-01-03');

      expect(result).toEqual([]);
    });

    it('should aggregate messages by day correctly', async () => {
      mockPrismaClient.um_chat.findMany.mockResolvedValue([{ chat_id: 1 }]);
      mockPrismaClient.$queryRaw.mockResolvedValue([
        { created_at: new Date('2024-01-01T10:00:00Z') },
        { created_at: new Date('2024-01-01T14:00:00Z') },
      ]);

      const result = await statisticsModel.getUserActivityByDateRange(1, 1, '2024-01-01', '2024-01-03');

      expect(result[0]).toEqual({
        date: '2024-01-01',
        messages: 2,
        displayDate: expect.any(String),
      });
    });
  });

  describe('getAllTickets', () => {
    it('should return ticket count', async () => {
      mockPrismaClient.um_chat.findMany.mockResolvedValue([{ chat_id: 1 }]);
      mockPrismaClient.um_chat_ticket.count.mockResolvedValue(5);

      const result = await statisticsModel.getAllTickets(1, 1);

      expect(result).toBe(5);
    });
  });

  describe('getAllTasksQueue', () => {
    it('should return task statistics by status', async () => {
      mockPrismaClient.um_status.findMany.mockResolvedValue([
        {
          status_name: 'Processing',
          um_task_queue: [{ updated_at: new Date('2024-01-01') }],
        },
      ]);

      const result = await statisticsModel.getAllTasksQueue('2024-01-01', '2024-01-01');

      expect(result[0]).toEqual({
        date: '2024-01-01',
        Processing: 1,
        Completed: 0,
        Failed: 0,
      });
    });
  });

  describe('getAllStatTask', () => {
    it('should return task statistics by priority', async () => {
      mockPrismaClient.um_task.groupBy.mockResolvedValue([
        {
          task_name: 'Task1',
          priority: 'High',
          _count: { task_name: 3 },
        },
      ]);

      const result = await statisticsModel.getAllStatTask();

      expect(result[0]).toEqual({
        taskName: 'Task1',
        priority: 'High',
        count: 3,
      });
    });
  });

  describe('getDailyTask', () => {
    it('should return task counts by status', async () => {
      mockPrismaClient.um_task_queue.groupBy.mockResolvedValue([{ status_id: 6, _count: 2 }]);

      const result = await statisticsModel.getDailyTask('2024-01-01');

      expect(result).toContainEqual({
        status: 'Processing',
        count: 2,
        fill: expect.any(String),
      });
    });

    it('should return zero counts when no tasks found', async () => {
      mockPrismaClient.um_task_queue.groupBy.mockResolvedValue([]);

      const result = await statisticsModel.getDailyTask('2024-01-01');

      expect(result).toHaveLength(3);
      expect(result.every((item) => item.count === 0)).toBe(true);
    });
  });
});
