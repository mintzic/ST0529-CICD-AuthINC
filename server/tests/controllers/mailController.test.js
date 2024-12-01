const request = require('supertest');
const app = require('../../src/app');
const mailController = require('../../src/controllers/mailController');
const taskModel = require('../../src/models/tasks');
const ExcelJS = require('exceljs');

// Mock taskModel
jest.mock('../../src/models/tasks');

// Mock logger
jest.mock('../../src/logger.js', () => ({
  warning: jest.fn(),
  info: jest.fn(),
  error: jest.fn(),
}));

describe('Mail Controller with Mocked Task Model', () => {
  beforeEach(() => {
    jest.clearAllMocks(); // Reset mocks before each test
  });

  test('should create an email task successfully', async () => {
    const mockReq = {
      body: {
        email: 'user@example.com',
        subject: 'Test Subject',
        text: 'Test Text',
        html: '<h1>Test HTML</h1>',
        user_id: 1,
        site_id: 1,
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

    await mailController.createEmailTask(mockReq, mockRes, mockNext);

    expect(taskModel.createTaskModel).toHaveBeenCalledWith(
      'sendEmail',
      'um_user',
      'user_id',
      {
        data: ['user@example.com'],
        content: '<h1>Test HTML</h1>',
        others: { subject: 'Test Subject', text: 'Test Text' },
        siteId: 1,
      },
      'Low',
      1,
      1
    );
    expect(mockRes.locals.success).toBe('Email Task created successfully');
    expect(mockNext).toHaveBeenCalled();
  });

  test('should handle invalid email error when creating email task', async () => {
    const mockReq = {
      body: {
        email: 'invalid-email',
        subject: 'Test Subject',
        text: 'Test Text',
      },
    };
    const mockRes = {
      locals: {},
      status: jest.fn().mockReturnThis(),
      send: jest.fn(),
    };
    const mockNext = jest.fn();

    await mailController.createEmailTask(mockReq, mockRes, mockNext);

    expect(taskModel.createTaskModel).not.toHaveBeenCalled();
    expect(mockRes.locals.error).toEqual([400, 'Invalid email address', 'Invalid email address']);
    expect(mockNext).toHaveBeenCalled();
  });

  test('should process valid emails from Excel file', async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Emails');
    worksheet.addRow(['email']);
    worksheet.addRow(['valid@example.com']);
    worksheet.addRow(['invalid-email']);

    const buffer = await workbook.xlsx.writeBuffer();

    const mockReq = {
      file: { buffer, mimetype: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
    };
    const mockRes = {
      locals: {},
    };
    const mockNext = jest.fn();

    await mailController.getEmails(mockReq, mockRes, mockNext);

    expect(mockRes.locals.contact.validContacts).toEqual([{ email: 'valid@example.com' }]);
    expect(mockRes.locals.contact.invalidContacts).toEqual([{ email: 'invalid-email' }]);
    expect(mockNext).toHaveBeenCalled();
  });

  test('should return error for invalid file format', async () => {
    const mockReq = {
      file: { buffer: Buffer.from('invalid file content'), mimetype: 'text/plain' },
      headers: { 'x-forwarded-for': '127.0.0.1', 'user-agent': 'Mozilla/5.0' }, // Mock headers
      body: { site_id: 1, user_id: 1 }, // Mock body
    };
    const mockRes = {
      status: jest.fn().mockReturnThis(),
      send: jest.fn(),
    };
    const mockNext = jest.fn();

    await mailController.getEmails(mockReq, mockRes, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(400);
    expect(mockRes.send).toHaveBeenCalledWith('Invalid file format. Please upload an Excel file.');
  });

  test('should create invite task successfully', async () => {
    const mockReq = {
      body: {
        email: 'user@example.com',
        url: 'http://example.com',
        user_id: 1,
        site_id: 1,
      },
    };
    const mockRes = {
      locals: { contact: { validContacts: ['user@example.com'] } },
      status: jest.fn().mockReturnThis(),
      send: jest.fn(),
    };
    const mockNext = jest.fn();

    // Mock taskModel.createTaskModel to resolve successfully
    taskModel.createTaskModel.mockResolvedValue('Task created successfully');

    await mailController.createInviteTask(mockReq, mockRes, mockNext);

    expect(taskModel.createTaskModel).toHaveBeenCalledWith(
      'sendInvite',
      'um_user',
      'user_id',
      {
        data: ['user@example.com'],
        content: 'http://example.com',
        siteId: 1,
      },
      'High',
      1,
      1
    );
    expect(mockRes.locals.success).toBe('Invite Task created successfully');
    expect(mockNext).toHaveBeenCalled();
  });
});