const { describe, beforeEach, test, expect } = require('@jest/globals');
const { PrismaClient } = require('@prisma/client');

jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn()
}));

const mockPrismaClient = {
  $executeRaw: jest.fn(),
  $disconnect: jest.fn(),
  um_notification_type: {
    findMany: jest.fn(),
    findFirst: jest.fn()
  },
  um_notification_category: {
    findMany: jest.fn(),
    findFirst: jest.fn()
  },
  um_notification_user_site: {
    findMany: jest.fn(),
    findFirst: jest.fn(),
    count: jest.fn()
  },
  um_user_site_role_permission: {
    findMany: jest.fn(),
    findFirst: jest.fn()
  }
};

PrismaClient.mockImplementation(() => mockPrismaClient);

const model = require('../../src/models/notification');

describe('Notification Model Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Create Notification', () => {
    test('should create notification successfully', async () => {
      mockPrismaClient.$executeRaw.mockResolvedValueOnce(undefined);

      const result = await model.createNotification(1, 1, 1, 'TEST', 'content', 'category');
      expect(result).toBe('Notification created successfully');
      expect(mockPrismaClient.$executeRaw).toHaveBeenCalled();
    });

    test('should handle creation error', async () => {
      mockPrismaClient.$executeRaw.mockRejectedValueOnce(new Error('DB Error'));

      await expect(model.createNotification(1, 1, 1, 'TEST', 'content', 'category')).rejects.toThrow('DB Error');
    });
  });

  describe('Get Notifications', () => {
    const mockNotifications = [{ notification_id: 1, content: 'Test' }];

    test('should get all notifications with pagination', async () => {
      mockPrismaClient.um_notification_user_site.findMany.mockResolvedValueOnce(mockNotifications);

      const result = await model.getAllNotifications();
      expect(result.notifications).toEqual(mockNotifications);
      expect(result.cursor).toBe(1);
    });

    test('should get notifications by type', async () => {
      mockPrismaClient.um_notification_type.findFirst.mockResolvedValueOnce({ type_id: 1 });
      mockPrismaClient.um_notification_user_site.findMany.mockResolvedValueOnce(mockNotifications);

      const result = await model.getNotificationByType('TEST');
      expect(result.notifications).toEqual(mockNotifications);
    });

    test('should get notifications by site', async () => {
      mockPrismaClient.um_user_site_role_permission.findMany.mockResolvedValueOnce([
        { user_site_role_permission_id: 1 },
      ]);
      mockPrismaClient.um_notification_user_site.findMany.mockResolvedValueOnce(mockNotifications);

      const result = await model.getNotificationBySite(1);
      expect(result.notifications).toEqual(mockNotifications);
    });
  });

  describe('User and Site Operations', () => {
    test('should get all users from site', async () => {
      const mockUsers = [{ um_user: { user_id: 1 } }, { um_user: { user_id: 2 } }];
      mockPrismaClient.um_user_site_role_permission.findMany.mockResolvedValueOnce(mockUsers);

      const result = await model.getAllUsersFromSite(1);
      expect(result).toEqual([1, 2]);
    });

    test('should get user site role ID', async () => {
      const mockRole = { user_site_role_permission_id: 1 };
      mockPrismaClient.um_user_site_role_permission.findFirst.mockResolvedValueOnce(mockRole);

      const result = await model.getUserSiteRoleId(1, 1);
      expect(result).toBe(1);
    });
  });

  describe('Type and Category Operations', () => {
    test('should get all types', async () => {
      const mockTypes = [{ type_id: 1, type_name: 'TEST' }];
      mockPrismaClient.um_notification_type.findMany.mockResolvedValueOnce(mockTypes);

      const result = await model.getAllTypes();
      expect(result).toEqual(mockTypes);
    });

    test('should get all categories', async () => {
      const mockCategories = [{ category_id: 1, category_name: 'TEST' }];
      mockPrismaClient.um_notification_category.findMany.mockResolvedValueOnce(mockCategories);

      const result = await model.getAllCategories();
      expect(result).toEqual(mockCategories);
    });
  });

  describe('Delete Operations', () => {
    test('should delete notification', async () => {
      mockPrismaClient.$executeRaw.mockResolvedValueOnce(undefined);

      const result = await model.deleteNotification(1, 1, 1);
      expect(result).toBe('Notification deleted successfully');
    });

    test('should delete category', async () => {
      mockPrismaClient.$executeRaw.mockResolvedValueOnce(undefined);

      const result = await model.deleteNotificationCategory(1, 1, 1);
      expect(result).toBe('Category deleted successfully');
    });
  });
});
