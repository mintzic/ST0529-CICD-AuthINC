const { describe, beforeEach, test, expect } = require('@jest/globals');
const roleController = require('../../src/controllers/roleController');
const roleModel = require('../../src/models/roleModel');
const logger = require('../../src/logger.js');

jest.mock('../../src/models/roleModel');
jest.mock('../../src/logger.js', () => ({
  warning: jest.fn(),
  info: jest.fn(),
  error: jest.fn(),
}));

describe('Role Controller Tests', () => {
  let mockReq, mockRes, mockNext;

  beforeEach(() => {
    jest.clearAllMocks();
    mockReq = {
      query: {},
      body: {},
      headers: {},
      method: 'GET',
      originalUrl: '/api/role',
    };
    mockRes = {
      locals: {},
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    mockNext = jest.fn();
  });

  // describe('checkAdmin', () => {
  //   test('should proceed to next middleware if user is admin', async () => {
  //     mockRes.locals.user_id = 1;
  //     mockReq.query.site_id = 1;
  //     roleModel.getRolePermissionByUserId.mockResolvedValue(true);

  //     await roleController.checkAdmin(mockReq, mockRes, mockNext);

  //     expect(mockNext).toHaveBeenCalled();
  //     expect(mockRes.status).not.toHaveBeenCalled();
  //   });

  //   test('should return 404 if user is not admin', async () => {
  //     mockRes.locals.user_id = 1;
  //     mockReq.query.site_id = 1;
  //     roleModel.getRolePermissionByUserId.mockResolvedValue(false);

  //     await roleController.checkAdmin(mockReq, mockRes, mockNext);

  //     expect(mockRes.status).toHaveBeenCalledWith(404);
  //     expect(mockRes.json).toHaveBeenCalledWith({ message: 'User Not Admin', isAdmin: false });
  //   });

  //   test('should handle errors', async () => {
  //     const error = new Error('DB error');
  //     roleModel.getRolePermissionByUserId.mockRejectedValue(error);

  //     await roleController.checkAdmin(mockReq, mockRes, mockNext);

  //     expect(mockRes.status).toHaveBeenCalledWith(500);
  //     expect(mockRes.json).toHaveBeenCalledWith({ message: 'Internal server error', isAdmin: false });
  //     expect(logger.error).toHaveBeenCalled();
  //   });
  // });

  describe('getResult', () => {
    test('should return isAdmin true', async () => {
      await roleController.getResult(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({ isAdmin: true });
    });
  });

  describe('checkSuperAdmin', () => {
    test('should proceed to next middleware if user is super admin', async () => {
      mockRes.locals.user_id = 1;
      roleModel.getUserRolePermissionByUserId.mockResolvedValue({ role_permission_id: 1 });

      await roleController.checkSuperAdmin(mockReq, mockRes, mockNext);

      expect(mockNext).toHaveBeenCalled();
      expect(mockRes.status).not.toHaveBeenCalled();
    });

    test('should return 404 if user is not found', async () => {
      mockRes.locals.user_id = 1;
      roleModel.getUserRolePermissionByUserId.mockResolvedValue(null);

      await roleController.checkSuperAdmin(mockReq, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({ message: 'User Not Found' });
    });

    // test('should handle errors', async () => {
    //   const error = new Error('DB error');
    //   roleModel.getUserRolePermissionByUserId.mockRejectedValue(error);

    //   await roleController.checkSuperAdmin(mockReq, mockRes, mockNext);

    //   expect(mockRes.status).toHaveBeenCalledWith(500);
    //   expect(mockRes.json).toHaveBeenCalledWith({ message: 'Internal server error' });
    //   expect(logger.error).toHaveBeenCalled();
    // });
  });
});
