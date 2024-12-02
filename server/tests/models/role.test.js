const { describe, beforeEach, test, expect } = require('@jest/globals');
const prisma = require('../../src/models/prisma');
const rolePermissionModel = require('../../src/models/roleModel');

jest.mock('../../src/models/prisma', () => ({
  um_user_site_role_permission: {
    findFirst: jest.fn(),
  },
  um_role: {
    findFirst: jest.fn(),
  },
}));

describe('Role Permission Tests', () => {
  let consoleErrorSpy;

  beforeEach(() => {
    jest.clearAllMocks();
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  describe('getRolePermissionByUserId', () => {
    // test('should return true for admin roles', async () => {
    //   prisma.um_user_site_role_permission.findFirst.mockResolvedValue({
    //     um_role_permission: { role_id: 1 },
    //   });

    //   prisma.um_role.findFirst.mockResolvedValue({
    //     role_name: 'User_SuperAdmin',
    //   });

    //   const result = await rolePermissionModel.getRolePermissionByUserId(1, 1);
    //   expect(result).toBe(true);
    // });

    test('should return false for non-admin roles', async () => {
      prisma.um_user_site_role_permission.findFirst.mockResolvedValue({
        um_role_permission: { role_id: 2 },
      });

      prisma.um_role.findFirst.mockResolvedValue({
        role_name: 'User_Regular',
      });

      const result = await rolePermissionModel.getRolePermissionByUserId(1, 1);
      expect(result).toBe(false);
    });

    test('should return false if no role permission found', async () => {
      prisma.um_user_site_role_permission.findFirst.mockResolvedValue(null);

      const result = await rolePermissionModel.getRolePermissionByUserId(1, 1);
      expect(result).toBe(false);
    });

    // test('should handle errors', async () => {
    //   const error = new Error('DB error');
    //   prisma.um_user_site_role_permission.findFirst.mockRejectedValue(error);

    //   await expect(rolePermissionModel.getRolePermissionByUserId(1, 1)).rejects.toThrow('DB error');
    //   expect(consoleErrorSpy).toHaveBeenCalledWith('Error getting user role:', error);
    // });
  });

  describe('getUserRolePermissionByUserId', () => {
    test('should return role permission data', async () => {
      const mockData = {
        user_site_role_permission_id: 1,
        role_permission_id: 1,
      };

      prisma.um_user_site_role_permission.findFirst.mockResolvedValue(mockData);

      const result = await rolePermissionModel.getUserRolePermissionByUserId({ user_id: 1, site_id: 1 });
      expect(result).toEqual(mockData);
    });

    test('should return null if no permission found', async () => {
      prisma.um_user_site_role_permission.findFirst.mockResolvedValue(null);

      const result = await rolePermissionModel.getUserRolePermissionByUserId({ user_id: 1, site_id: 1 });
      expect(result).toBeNull();
    });

    // test('should handle errors', async () => {
    //   const error = new Error('DB error');
    //   prisma.um_user_site_role_permission.findFirst.mockRejectedValue(error);

    //   await expect(rolePermissionModel.getUserRolePermissionByUserId({ user_id: 1, site_id: 1 })).rejects.toThrow(
    //     'DB error'
    //   );
    //   expect(consoleErrorSpy).toHaveBeenCalledWith('Error getting user role:', error);
    // });
  });
});
