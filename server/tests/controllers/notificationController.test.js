const { describe, beforeEach, test, expect } = require('@jest/globals');
const notificationController = require('../../src/controllers/notificationController');
const taskModel = require('../../src/models/tasks');
const logger = require('../../src/logger.js');

// Mock taskModel
jest.mock('../../src/models/tasks');

// Mock logger
jest.mock('../../src/logger.js', () => ({
  warning: jest.fn(),
  info: jest.fn(),
  error: jest.fn(),
}));

describe('Notification Controller Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks(); // Reset mocks before each test
  });

  test('should create a notification task successfully', async () => {
    const mockReq = {
      body: {
        type_name: 'Test Type',
        category_name: 'Test Category',
        content: 'Test Content',
        priority: 'High',
        site_id: 1,
        user_id: 1,
      },
    };
    const mockRes = {
      locals: {},
      status: jest.fn().mockReturnThis(),
      send: jest.fn(),
    };
    const mockNext = jest.fn();

    // Mock taskModel.createTaskModel to resolve successfully
    taskModel.createTaskModel.mockResolvedValue('Task created successfully');

    await notificationController.createNotificationTask(mockReq, mockRes, mockNext);

    expect(taskModel.createTaskModel).toHaveBeenCalledWith(
      'sendNotification',
      'um_user',
      'user_id',
      {
        content: 'Test Content',
        data: [1],
        siteId: 1,
        others: { type: 'Test Type', category: 'Test Category' },
      },
      'High',
      1,
      1
    );
    expect(mockRes.locals.success).toBe('Notification created successfully');
    expect(mockNext).toHaveBeenCalled();
  });

  test('should handle missing required fields', async () => {
    const mockReq = {
      body: {
        type_name: 'Test Type',
        // Missing category_name, content, priority, site_id, user_id
      },
    };
    const mockRes = {
      locals: {},
      status: jest.fn().mockReturnThis(),
      send: jest.fn(),
    };
    const mockNext = jest.fn();

    await notificationController.createNotificationTask(mockReq, mockRes, mockNext);

    expect(taskModel.createTaskModel).not.toHaveBeenCalled();
    expect(mockRes.locals.error).toEqual([400, 'Missing required fields', 'Missing required fields']);
    expect(mockNext).toHaveBeenCalled();
  });

  test('should handle error during task creation', async () => {
    const mockReq = {
      body: {
        type_name: 'Test Type',
        category_name: 'Test Category',
        content: 'Test Content',
        priority: 'High',
        site_id: 1,
        user_id: 1,
      },
    };
    const mockRes = {
      locals: {},
      status: jest.fn().mockReturnThis(),
      send: jest.fn(),
    };
    const mockNext = jest.fn();

    // Mock taskModel.createTaskModel to reject with an error
    taskModel.createTaskModel.mockRejectedValue(new Error('Task creation failed'));

    await notificationController.createNotificationTask(mockReq, mockRes, mockNext);

    expect(mockRes.locals.error).toEqual([500, 'Error creating notification', expect.any(Error)]);
    expect(mockNext).toHaveBeenCalled();
  });
});