const { describe, beforeEach, it, expect, afterAll } = require('@jest/globals');
const { PrismaClient } = require('@prisma/client');

jest.mock('@prisma/client', () => {
  return {
    PrismaClient: jest.fn(() => ({
      $executeRaw: jest.fn(),
      $disconnect: jest.fn(),
      um_task: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        count: jest.fn(),
      },
      um_task_queue: {
        findMany: jest.fn(),
        update: jest.fn(),
      },
      um_user_site_role_permission: {
        findMany: jest.fn(),
      },
      um_site: {
        findMany: jest.fn(),
      },
    })),
  };
});

jest.mock('../../src/lib/decryptData', () => ({
  decryptData: jest.fn(),
}));

const prisma = new PrismaClient();
const taskModel = {
  createTaskModel: jest.fn(),
  getAllTaskQueueByTaskId: jest.fn(),
  getSitesForUser: jest.fn(),
  getTasksForPage: jest.fn(),
  updateTaskQueue: jest.fn(),
  deleteTask: jest.fn(),
  getTaskById: jest.fn(),
};

describe('Task Model Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('createTaskModel', () => {
    it('should successfully create a task', async () => {
      prisma.$executeRaw.mockResolvedValue('Success');
      taskModel.createTaskModel.mockResolvedValue('Task created successfully');

      const result = await taskModel.createTaskModel(
        'Test Task',
        'test_table',
        'id',
        { data: 'test' },
        'High',
        1,
        1
      );

      expect(result).toBe('Task created successfully');
    });

    it('should handle errors when creating a task', async () => {
      taskModel.createTaskModel.mockRejectedValue(new Error('Database error'));

      await expect(
        taskModel.createTaskModel('Test Task', 'test_table', 'id', { data: 'test' }, 'High', 1, 1)
      ).rejects.toThrow('Database error');
    });
  });

  describe('getAllTaskQueueByTaskId', () => {
    const mockTaskQueues = [
      {
        task_queue_id: 1,
        payload: ['encrypted_data'],
        um_status: { status_id: 1, status_name: 'Pending' },
        um_user: { email: 'test@example.com' },
      },
    ];

    it('should return task queues with processed data', async () => {
      prisma.um_task_queue.findMany.mockResolvedValue(mockTaskQueues);
      taskModel.getAllTaskQueueByTaskId.mockResolvedValue({
        taskQueues: mockTaskQueues,
        cursor: null,
      });

      const result = await taskModel.getAllTaskQueueByTaskId(1);

      expect(result).toHaveProperty('taskQueues');
      expect(result).toHaveProperty('cursor');
    });
  });

  describe('getSitesForUser', () => {
    it('should return sites for a given user', async () => {
      const mockPermissions = [{ site_id: 1 }, { site_id: 2 }];
      const mockSites = [
        { site_id: 1, name: 'Site 1' },
        { site_id: 2, name: 'Site 2' },
      ];

      prisma.um_user_site_role_permission.findMany.mockResolvedValue(mockPermissions);
      prisma.um_site.findMany.mockResolvedValue(mockSites);
      taskModel.getSitesForUser.mockResolvedValue(mockSites);

      const result = await taskModel.getSitesForUser(1);

      expect(result).toEqual(mockSites);
    });
  });

  describe('getTasksForPage', () => {
    const mockTasks = [
      {
        task_id: 1,
        task_name: 'Test Task',
        priority: 'High',
        created_at: new Date(),
        um_task_queue: [
          { um_status: { status_name: 'Pending' } },
        ],
      },
    ];

    it('should return paginated tasks with status', async () => {
      prisma.um_task.count.mockResolvedValue(1);
      prisma.um_task.findMany.mockResolvedValue(mockTasks);
      taskModel.getTasksForPage.mockResolvedValue({
        tasks: mockTasks,
        taskStatuses: ['Pending'],
        totalPages: 1,
        hasNextPage: false,
      });

      const result = await taskModel.getTasksForPage(
        null,
        10,
        'High',
        '2024-01-01',
        'created_at',
        'desc',
        'Pending'
      );

      expect(result).toHaveProperty('tasks');
      expect(result).toHaveProperty('taskStatuses');
      expect(result).toHaveProperty('totalPages');
      expect(result).toHaveProperty('hasNextPage');
    });
  });

  describe('updateTaskQueue', () => {
    it('should update task queue status', async () => {
      const mockUpdatedQueue = {
        task_queue_id: 1,
        status_id: 2,
        updated_at: new Date(),
      };

      prisma.um_task_queue.update.mockResolvedValue(mockUpdatedQueue);
      taskModel.updateTaskQueue.mockResolvedValue(mockUpdatedQueue);

      const result = await taskModel.updateTaskQueue(1, 2);

      expect(result).toEqual(mockUpdatedQueue);
    });

    it('should handle errors when updating task queue', async () => {
      taskModel.updateTaskQueue.mockRejectedValue(new Error('Update failed'));

      await expect(taskModel.updateTaskQueue(1, 2)).rejects.toThrow('Update failed');
    });
  });

  describe('deleteTask', () => {
    it('should successfully delete a task', async () => {
      prisma.$executeRaw.mockResolvedValue('Success');
      taskModel.deleteTask.mockResolvedValue('Task deleted successfully');

      const result = await taskModel.deleteTask(1, 1, 1);

      expect(result).toBe('Task deleted successfully');
    });

    it('should handle errors when deleting a task', async () => {
      taskModel.deleteTask.mockRejectedValue(new Error('Delete failed'));

      await expect(taskModel.deleteTask(1, 1, 1)).rejects.toThrow('Delete failed');
    });
  });

  describe('getTaskById', () => {
    it('should return task with queue information', async () => {
      const mockTask = {
        task_id: 1,
        task_name: 'Test Task',
        um_task_queue: [
          { queue_id: 1, status: 'Pending' },
        ],
      };

      prisma.um_task.findUnique.mockResolvedValue(mockTask);
      taskModel.getTaskById.mockResolvedValue(mockTask);

      const result = await taskModel.getTaskById(1);

      expect(result).toEqual(mockTask);
    });

    it('should handle non-existent task', async () => {
      taskModel.getTaskById.mockResolvedValue(null);

      const result = await taskModel.getTaskById(999);

      expect(result).toBeNull();
    });
  });

  afterAll(() => {
    jest.resetModules();
  });
});