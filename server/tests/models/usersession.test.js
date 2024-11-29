const { findUserSession } = require('../../src/models/userSessionModel');
const { describe, beforeEach, it, expect } = require('@jest/globals');

// Mock the entire prisma module instead of PrismaClient
jest.mock('../../src/models/prisma', () => ({
  um_session: {
    findFirst: jest.fn()
  }
}));

// Import the mocked module
const prisma = require('../../src/models/prisma');

describe('findUserSession', () => {
  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
  });

  const mockSession = {
    session_id: 1,
    user_id: 123,
    site_id: 456,
    login_at: new Date(),
    logout_at: null,
    refresh_token: 'valid-refresh-token',
    um_site: {
      site_id: 456,
      site_name: 'Test Site',
      site_api_key: 'test-api-key',
      status_id: 1
    },
    um_user: {
      user_id: 123,
      email: 'test@example.com',
      status_id: 1
    }
  };

  it('should find a valid user session with correct parameters', async () => {
    // Arrange
    const userId = 123;
    const siteId = 456;
    const refreshToken = 'valid-refresh-token';
    
    prisma.um_session.findFirst.mockResolvedValue(mockSession);

    // Act
    const result = await findUserSession(userId, siteId, refreshToken);

    // Assert
    expect(result).toEqual(mockSession);
    expect(prisma.um_session.findFirst).toHaveBeenCalledWith({
      where: {
        user_id: userId,
        site_id: siteId,
        refresh_token: refreshToken,
      },
      include: {
        um_site: true,
        um_user: true,
      },
    });
    expect(prisma.um_session.findFirst).toHaveBeenCalledTimes(1);
  });

  it('should return null when no session is found', async () => {
    // Arrange
    const userId = 999;
    const siteId = 888;
    const refreshToken = 'invalid-token';
    
    prisma.um_session.findFirst.mockResolvedValue(null);

    // Act
    const result = await findUserSession(userId, siteId, refreshToken);

    // Assert
    expect(result).toBeNull();
    expect(prisma.um_session.findFirst).toHaveBeenCalledWith({
      where: {
        user_id: userId,
        site_id: siteId,
        refresh_token: refreshToken,
      },
      include: {
        um_site: true,
        um_user: true,
      },
    });
  });

  it('should throw an error when database query fails', async () => {
    // Arrange
    const userId = 123;
    const siteId = 456;
    const refreshToken = 'valid-refresh-token';
    const dbError = new Error('Database connection failed');
    
    prisma.um_session.findFirst.mockRejectedValue(dbError);

    // Act & Assert
    await expect(findUserSession(userId, siteId, refreshToken))
      .rejects
      .toThrow('Database connection failed');
  });

  it('should handle invalid input parameters', async () => {
    // Arrange
    prisma.um_session.findFirst.mockResolvedValue(null);
    
    const invalidInputs = [
      [null, 456, 'token'],
      [123, null, 'token'],
      [123, 456, null],
      [undefined, 456, 'token'],
      [123, undefined, 'token'],
      [123, 456, undefined],
    ];

    for (const [userId, siteId, refreshToken] of invalidInputs) {
      // Act
      const result = await findUserSession(userId, siteId, refreshToken);

      // Assert
      expect(result).toBeNull();
      expect(prisma.um_session.findFirst).toHaveBeenCalledWith({
        where: {
          user_id: userId,
          site_id: siteId,
          refresh_token: refreshToken,
        },
        include: {
          um_site: true,
          um_user: true,
        },
      });
    }
  });
});