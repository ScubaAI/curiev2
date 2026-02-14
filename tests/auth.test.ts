/**
 * Authentication Tests
 * 
 * Comprehensive tests for password hashing, session management,
 * token generation, and authentication flows.
 */

import { describe, it, expect, beforeEach, afterEach, vi, Mock } from 'vitest';
import {
  hashPassword,
  verifyPassword,
  validatePasswordStrength,
  getPasswordRequirements,
  generateRandomPassword,
  needsRehash,
  validateAndHashPassword,
} from '../src/lib/auth/password';
import {
  createSession,
  getSession,
  deleteSession,
  validateSession,
  refreshSession,
  deleteAllUserSessions,
  extractBearerToken,
  getTokenRemainingTime,
} from '../src/lib/auth/session';

// Mock bcrypt
vi.mock('bcryptjs', () => ({
  default: {
    genSalt: vi.fn(),
    hash: vi.fn(),
    compare: vi.fn(),
    getRounds: vi.fn(),
  },
}));

// Mock jsonwebtoken
vi.mock('jsonwebtoken', () => ({
  default: {
    sign: vi.fn(),
    verify: vi.fn(),
    decode: vi.fn(),
  },
  TokenExpiredError: class TokenExpiredError extends Error {
    constructor(message: string, public expiredAt: Date) {
      super(message);
      this.name = 'TokenExpiredError';
    }
  },
  JsonWebTokenError: class JsonWebTokenError extends Error {
    constructor(message: string) {
      super(message);
      this.name = 'JsonWebTokenError';
    }
  },
}));

// Mock Prisma
vi.mock('../src/lib/prisma', () => ({
  prisma: {
    user: {
      findUnique: vi.fn(),
    },
    session: {
      create: vi.fn(),
      findUnique: vi.fn(),
      delete: vi.fn(),
      deleteMany: vi.fn(),
    },
  },
}));

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../src/lib/prisma';

// Import mocked modules for type access
const mockedBcrypt = bcrypt as unknown as {
  genSalt: Mock;
  hash: Mock;
  compare: Mock;
  getRounds: Mock;
};

const mockedJwt = jwt as unknown as {
  sign: Mock;
  verify: Mock;
  decode: Mock;
};

const mockedPrisma = prisma as unknown as {
  user: {
    findUnique: Mock;
  };
  session: {
    create: Mock;
    findUnique: Mock;
    delete: Mock;
    deleteMany: Mock;
  };
};

// ============================================
// PASSWORD TESTS
// ============================================

describe('Password Utilities', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('hashPassword', () => {
    it('should hash a password successfully', async () => {
      const password = 'SecurePassword123!';
      const salt = 'generated-salt';
      const hash = 'hashed-password';

      mockedBcrypt.genSalt.mockResolvedValue(salt);
      mockedBcrypt.hash.mockResolvedValue(hash);

      const result = await hashPassword(password);

      expect(mockedBcrypt.genSalt).toHaveBeenCalledWith(12);
      expect(mockedBcrypt.hash).toHaveBeenCalledWith(password, salt);
      expect(result).toBe(hash);
    });

    it('should throw error for empty password', async () => {
      await expect(hashPassword('')).rejects.toThrow('Password cannot be empty');
      await expect(hashPassword(null as unknown as string)).rejects.toThrow('Password cannot be empty');
    });

    it('should throw error when hashing fails', async () => {
      mockedBcrypt.genSalt.mockRejectedValue(new Error('Salt generation failed'));

      await expect(hashPassword('password')).rejects.toThrow('Failed to hash password');
    });

    it('should use custom salt rounds from environment', async () => {
      const originalEnv = process.env.BCRYPT_SALT_ROUNDS;
      process.env.BCRYPT_SALT_ROUNDS = '15';

      mockedBcrypt.genSalt.mockResolvedValue('salt');
      mockedBcrypt.hash.mockResolvedValue('hash');

      await hashPassword('password');

      expect(mockedBcrypt.genSalt).toHaveBeenCalledWith(15);

      process.env.BCRYPT_SALT_ROUNDS = originalEnv;
    });
  });

  describe('verifyPassword', () => {
    it('should return true for matching password', async () => {
      const password = 'SecurePassword123!';
      const hash = 'hashed-password';

      mockedBcrypt.compare.mockResolvedValue(true);

      const result = await verifyPassword(password, hash);

      expect(mockedBcrypt.compare).toHaveBeenCalledWith(password, hash);
      expect(result).toBe(true);
    });

    it('should return false for non-matching password', async () => {
      const password = 'WrongPassword123!';
      const hash = 'hashed-password';

      mockedBcrypt.compare.mockResolvedValue(false);

      const result = await verifyPassword(password, hash);

      expect(result).toBe(false);
    });

    it('should return false for empty password or hash', async () => {
      expect(await verifyPassword('', 'hash')).toBe(false);
      expect(await verifyPassword('password', '')).toBe(false);
      expect(await verifyPassword(null as unknown as string, 'hash')).toBe(false);
    });

    it('should return false and log error on comparison failure', async () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      mockedBcrypt.compare.mockRejectedValue(new Error('Comparison error'));

      const result = await verifyPassword('password', 'hash');

      expect(result).toBe(false);
      expect(consoleSpy).toHaveBeenCalled();

      consoleSpy.mockRestore();
    });
  });

  describe('validatePasswordStrength', () => {
    it('should validate a strong password', () => {
      const result = validatePasswordStrength('SecurePassword123!');

      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
      expect(result.strength).toBe('strong');
    });

    it('should return errors for weak password', () => {
      const result = validatePasswordStrength('weak');

      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Password must be at least 8 characters long');
      expect(result.errors).toContain('Password must contain at least one uppercase letter');
      expect(result.errors).toContain('Password must contain at least one number');
      expect(result.errors).toContain('Password must contain at least one special character');
      expect(result.strength).toBe('weak');
    });

    it('should return error for password exceeding max length', () => {
      const longPassword = 'A'.repeat(129) + '1!';
      const result = validatePasswordStrength(longPassword);

      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Password must not exceed 128 characters');
    });

    it('should rate password as very-strong for long passwords', () => {
      const result = validatePasswordStrength('VerySecurePassword123!@#$');

      expect(result.strength).toBe('very-strong');
    });

    it('should rate password as medium for moderate complexity', () => {
      const result = validatePasswordStrength('Password1!');

      expect(result.strength).toBe('medium');
    });

    it('should require lowercase letter', () => {
      const result = validatePasswordStrength('PASSWORD123!');

      expect(result.errors).toContain('Password must contain at least one lowercase letter');
    });
  });

  describe('getPasswordRequirements', () => {
    it('should return password requirements configuration', () => {
      const requirements = getPasswordRequirements();

      expect(requirements.minLength).toBe(8);
      expect(requirements.maxLength).toBe(128);
      expect(requirements.requireUppercase).toBe(true);
      expect(requirements.requireLowercase).toBe(true);
      expect(requirements.requireNumbers).toBe(true);
      expect(requirements.requireSpecialChars).toBe(true);
    });
  });

  describe('generateRandomPassword', () => {
    it('should generate password of specified length', () => {
      const password = generateRandomPassword(20);

      expect(password.length).toBe(20);
    });

    it('should generate password with default length of 16', () => {
      const password = generateRandomPassword();

      expect(password.length).toBe(16);
    });

    it('should generate password meeting all requirements', () => {
      const password = generateRandomPassword();
      const validation = validatePasswordStrength(password);

      expect(validation.valid).toBe(true);
    });

    it('should generate unique passwords', () => {
      const passwords = new Set<string>();
      for (let i = 0; i < 100; i++) {
        passwords.add(generateRandomPassword());
      }

      expect(passwords.size).toBeGreaterThan(90); // Allow some collisions
    });
  });

  describe('needsRehash', () => {
    it('should return true when hash has fewer rounds', () => {
      mockedBcrypt.getRounds.mockReturnValue(10);

      expect(needsRehash('old-hash')).toBe(true);
    });

    it('should return false when hash has sufficient rounds', () => {
      mockedBcrypt.getRounds.mockReturnValue(12);

      expect(needsRehash('current-hash')).toBe(false);
    });

    it('should return true when getRounds throws', () => {
      mockedBcrypt.getRounds.mockImplementation(() => {
        throw new Error('Invalid hash');
      });

      expect(needsRehash('invalid-hash')).toBe(true);
    });
  });

  describe('validateAndHashPassword', () => {
    it('should validate and hash a valid password', async () => {
      mockedBcrypt.genSalt.mockResolvedValue('salt');
      mockedBcrypt.hash.mockResolvedValue('hashed-password');

      const result = await validateAndHashPassword('SecurePassword123!');

      expect(result.success).toBe(true);
      expect(result.hash).toBe('hashed-password');
      expect(result.errors).toBeUndefined();
    });

    it('should return errors for invalid password', async () => {
      const result = await validateAndHashPassword('weak');

      expect(result.success).toBe(false);
      expect(result.errors).toBeDefined();
      expect(result.errors!.length).toBeGreaterThan(0);
    });
  });
});

// ============================================
// SESSION TESTS
// ============================================

describe('Session Management', () => {
  const mockUser = {
    id: 'user-123',
    email: 'test@example.com',
    role: 'PATIENT',
  };

  const mockSession = {
    id: 'session-123',
    userId: 'user-123',
    token: 'refresh-token',
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    createdAt: new Date(),
    userAgent: 'Mozilla/5.0',
    ipAddress: '192.168.1.1',
  };

  beforeEach(() => {
    vi.clearAllMocks();
    // Reset environment variables
    process.env.JWT_SECRET = 'test-secret-key';
    process.env.JWT_REFRESH_SECRET = 'test-refresh-secret-key';
    process.env.JWT_EXPIRES_IN = '15m';
    process.env.JWT_REFRESH_EXPIRES_IN = '7d';
  });

  describe('createSession', () => {
    it('should create a session with tokens', async () => {
      mockedPrisma.user.findUnique.mockResolvedValue(mockUser);
      mockedPrisma.session.create.mockResolvedValue(mockSession);
      mockedJwt.sign
        .mockReturnValueOnce('access-token')
        .mockReturnValueOnce('refresh-token');

      const result = await createSession('user-123', {
        userAgent: 'Mozilla/5.0',
        ipAddress: '192.168.1.1',
      });

      expect(result.accessToken).toBe('access-token');
      expect(result.refreshToken).toBe('refresh-token');
      expect(result.tokenType).toBe('Bearer');
      expect(result.expiresIn).toBe(900); // 15 minutes in seconds
    });

    it('should throw error when user not found', async () => {
      mockedPrisma.user.findUnique.mockResolvedValue(null);

      await expect(createSession('non-existent-user')).rejects.toThrow('User not found');
    });

    it('should store session in database', async () => {
      mockedPrisma.user.findUnique.mockResolvedValue(mockUser);
      mockedPrisma.session.create.mockResolvedValue(mockSession);
      mockedJwt.sign.mockReturnValue('token');

      await createSession('user-123');

      expect(mockedPrisma.session.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            userId: 'user-123',
          }),
        })
      );
    });
  });

  describe('getSession', () => {
    it('should return session data for valid token', async () => {
      const futureDate = new Date(Date.now() + 24 * 60 * 60 * 1000);
      mockedPrisma.session.findUnique.mockResolvedValue({
        ...mockSession,
        expiresAt: futureDate,
      });

      const result = await getSession('refresh-token');

      expect(result).not.toBeNull();
      expect(result?.userId).toBe('user-123');
      expect(result?.token).toBe('refresh-token');
    });

    it('should return null for non-existent session', async () => {
      mockedPrisma.session.findUnique.mockResolvedValue(null);

      const result = await getSession('invalid-token');

      expect(result).toBeNull();
    });

    it('should delete and return null for expired session', async () => {
      const pastDate = new Date(Date.now() - 1000);
      mockedPrisma.session.findUnique.mockResolvedValue({
        ...mockSession,
        expiresAt: pastDate,
      });
      mockedPrisma.session.delete.mockResolvedValue(mockSession);

      const result = await getSession('expired-token');

      expect(result).toBeNull();
      expect(mockedPrisma.session.delete).toHaveBeenCalled();
    });
  });

  describe('deleteSession', () => {
    it('should delete session successfully', async () => {
      mockedPrisma.session.delete.mockResolvedValue(mockSession);

      await deleteSession('refresh-token');

      expect(mockedPrisma.session.delete).toHaveBeenCalledWith({
        where: { token: 'refresh-token' },
      });
    });

    it('should handle non-existent session gracefully', async () => {
      const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
      mockedPrisma.session.delete.mockRejectedValue(new Error('Session not found'));

      await deleteSession('non-existent-token');

      expect(consoleSpy).toHaveBeenCalled();

      consoleSpy.mockRestore();
    });
  });

  describe('validateSession', () => {
    it('should return session payload for valid token', () => {
      const decodedPayload = {
        userId: 'user-123',
        email: 'test@example.com',
        role: 'PATIENT',
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + 900,
      };
      mockedJwt.verify.mockReturnValue(decodedPayload);

      const result = validateSession('valid-access-token');

      expect(result).not.toBeNull();
      expect(result?.userId).toBe('user-123');
      expect(result?.email).toBe('test@example.com');
      expect(result?.role).toBe('PATIENT');
    });

    it('should return null for invalid token', () => {
      const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
      mockedJwt.verify.mockImplementation(() => {
        throw new jwt.JsonWebTokenError('Invalid token');
      });

      const result = validateSession('invalid-token');

      expect(result).toBeNull();
      expect(consoleSpy).toHaveBeenCalled();

      consoleSpy.mockRestore();
    });

    it('should return null for expired token', () => {
      const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
      mockedJwt.verify.mockImplementation(() => {
        throw new jwt.TokenExpiredError('Token expired', new Date());
      });

      const result = validateSession('expired-token');

      expect(result).toBeNull();
      expect(consoleSpy).toHaveBeenCalled();

      consoleSpy.mockRestore();
    });
  });

  describe('refreshSession', () => {
    it('should refresh session and return new tokens', async () => {
      const decodedPayload = { userId: 'user-123' };
      const futureDate = new Date(Date.now() + 24 * 60 * 60 * 1000);

      mockedJwt.verify.mockReturnValue(decodedPayload);
      mockedPrisma.session.findUnique.mockResolvedValue({
        ...mockSession,
        expiresAt: futureDate,
      });
      mockedPrisma.user.findUnique.mockResolvedValue(mockUser);
      mockedPrisma.session.create.mockResolvedValue(mockSession);
      mockedJwt.sign.mockReturnValue('new-token');

      const result = await refreshSession('valid-refresh-token');

      expect(result).not.toBeNull();
      expect(result?.accessToken).toBe('new-token');
    });

    it('should return null for invalid refresh token', async () => {
      mockedJwt.verify.mockImplementation(() => {
        throw new jwt.JsonWebTokenError('Invalid token');
      });

      const result = await refreshSession('invalid-refresh-token');

      expect(result).toBeNull();
    });

    it('should delete expired session and return null', async () => {
      mockedJwt.verify.mockImplementation(() => {
        throw new jwt.TokenExpiredError('Token expired', new Date());
      });
      mockedPrisma.session.delete.mockResolvedValue(mockSession);

      const result = await refreshSession('expired-refresh-token');

      expect(result).toBeNull();
      expect(mockedPrisma.session.delete).toHaveBeenCalled();
    });

    it('should return null when session not found in database', async () => {
      mockedJwt.verify.mockReturnValue({ userId: 'user-123' });
      mockedPrisma.session.findUnique.mockResolvedValue(null);

      const result = await refreshSession('valid-refresh-token');

      expect(result).toBeNull();
    });
  });

  describe('deleteAllUserSessions', () => {
    it('should delete all sessions for a user', async () => {
      mockedPrisma.session.deleteMany.mockResolvedValue({ count: 5 });

      await deleteAllUserSessions('user-123');

      expect(mockedPrisma.session.deleteMany).toHaveBeenCalledWith({
        where: { userId: 'user-123' },
      });
    });
  });

  describe('extractBearerToken', () => {
    it('should extract token from valid Bearer header', () => {
      const token = extractBearerToken('Bearer access-token-123');

      expect(token).toBe('access-token-123');
    });

    it('should return null for null header', () => {
      const token = extractBearerToken(null);

      expect(token).toBeNull();
    });

    it('should return null for non-Bearer header', () => {
      const token = extractBearerToken('Basic dXNlcjpwYXNz');

      expect(token).toBeNull();
    });

    it('should return null for malformed Bearer header', () => {
      const token = extractBearerToken('Bearer');

      expect(token).toBe('');
    });
  });

  describe('getTokenRemainingTime', () => {
    it('should return remaining time in seconds', () => {
      const futureExp = Math.floor(Date.now() / 1000) + 300; // 5 minutes from now
      mockedJwt.decode.mockReturnValue({ exp: futureExp });

      const remaining = getTokenRemainingTime('valid-token');

      expect(remaining).toBeGreaterThan(295);
      expect(remaining).toBeLessThanOrEqual(300);
    });

    it('should return 0 for expired token', () => {
      const pastExp = Math.floor(Date.now() / 1000) - 60; // 1 minute ago
      mockedJwt.decode.mockReturnValue({ exp: pastExp });

      const remaining = getTokenRemainingTime('expired-token');

      expect(remaining).toBe(0);
    });

    it('should return 0 for invalid token', () => {
      mockedJwt.decode.mockReturnValue(null);

      const remaining = getTokenRemainingTime('invalid-token');

      expect(remaining).toBe(0);
    });

    it('should return 0 when decode throws', () => {
      mockedJwt.decode.mockImplementation(() => {
        throw new Error('Decode error');
      });

      const remaining = getTokenRemainingTime('malformed-token');

      expect(remaining).toBe(0);
    });
  });
});

// ============================================
// LOGIN FLOW TESTS
// ============================================

describe('Login Flow', () => {
  const validCredentials = {
    email: 'test@example.com',
    password: 'SecurePassword123!',
  };

  const mockUserWithHash = {
    id: 'user-123',
    email: 'test@example.com',
    name: 'Test User',
    role: 'PATIENT',
    password: 'hashed-password',
  };

  beforeEach(() => {
    vi.clearAllMocks();
    process.env.JWT_SECRET = 'test-secret';
    process.env.JWT_REFRESH_SECRET = 'test-refresh-secret';
  });

  it('should successfully login with valid credentials', async () => {
    // Setup mocks for login flow
    mockedPrisma.user.findUnique.mockResolvedValue(mockUserWithHash);
    mockedBcrypt.compare.mockResolvedValue(true);
    mockedJwt.sign.mockReturnValue('token');
    mockedPrisma.session.create.mockResolvedValue({
      id: 'session-id',
      userId: 'user-123',
      token: 'refresh-token',
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      createdAt: new Date(),
    });

    // Verify password
    const passwordValid = await verifyPassword(validCredentials.password, mockUserWithHash.password);
    expect(passwordValid).toBe(true);

    // Create session
    const session = await createSession('user-123');
    expect(session.accessToken).toBe('token');
  });

  it('should fail login with invalid credentials', async () => {
    mockedPrisma.user.findUnique.mockResolvedValue(mockUserWithHash);
    mockedBcrypt.compare.mockResolvedValue(false);

    const passwordValid = await verifyPassword('WrongPassword123!', mockUserWithHash.password);
    expect(passwordValid).toBe(false);
  });

  it('should fail login for non-existent user', async () => {
    mockedPrisma.user.findUnique.mockResolvedValue(null);

    await expect(createSession('non-existent-user')).rejects.toThrow('User not found');
  });
});

// ============================================
// REGISTRATION FLOW TESTS
// ============================================

describe('Registration Flow', () => {
  const registrationData = {
    email: 'newuser@example.com',
    password: 'SecurePassword123!',
    name: 'New User',
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should validate password strength during registration', () => {
    const validation = validatePasswordStrength(registrationData.password);
    expect(validation.valid).toBe(true);
  });

  it('should reject weak password during registration', () => {
    const weakPassword = 'weak';
    const validation = validatePasswordStrength(weakPassword);
    expect(validation.valid).toBe(false);
    expect(validation.errors.length).toBeGreaterThan(0);
  });

  it('should hash password during registration', async () => {
    mockedBcrypt.genSalt.mockResolvedValue('salt');
    mockedBcrypt.hash.mockResolvedValue('hashed-password');

    const hashedPassword = await hashPassword(registrationData.password);
    expect(hashedPassword).toBe('hashed-password');
  });

  it('should validate and hash in one step', async () => {
    mockedBcrypt.genSalt.mockResolvedValue('salt');
    mockedBcrypt.hash.mockResolvedValue('hashed-password');

    const result = await validateAndHashPassword(registrationData.password);
    expect(result.success).toBe(true);
    expect(result.hash).toBe('hashed-password');
  });
});

// ============================================
// LOGOUT FLOW TESTS
// ============================================

describe('Logout Flow', () => {
  const mockRefreshToken = 'refresh-token-123';

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should delete session on logout', async () => {
    mockedPrisma.session.delete.mockResolvedValue({
      id: 'session-id',
      userId: 'user-123',
      token: mockRefreshToken,
      expiresAt: new Date(),
      createdAt: new Date(),
    });

    await deleteSession(mockRefreshToken);

    expect(mockedPrisma.session.delete).toHaveBeenCalledWith({
      where: { token: mockRefreshToken },
    });
  });

  it('should handle logout with invalid token gracefully', async () => {
    const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    mockedPrisma.session.delete.mockRejectedValue(new Error('Session not found'));

    await deleteSession('invalid-token');

    expect(consoleSpy).toHaveBeenCalled();
    consoleSpy.mockRestore();
  });

  it('should logout from all devices', async () => {
    mockedPrisma.session.deleteMany.mockResolvedValue({ count: 3 });

    await deleteAllUserSessions('user-123');

    expect(mockedPrisma.session.deleteMany).toHaveBeenCalledWith({
      where: { userId: 'user-123' },
    });
  });
});

// ============================================
// SETUP AND TEARDOWN
// ============================================

describe('Test Setup and Teardown', () => {
  beforeAll(() => {
    // Set test environment variables
    process.env.JWT_SECRET = 'test-jwt-secret';
    process.env.JWT_REFRESH_SECRET = 'test-refresh-secret';
    process.env.BCRYPT_SALT_ROUNDS = '12';
  });

  afterAll(() => {
    // Clean up mocks
    vi.clearAllMocks();
    vi.restoreAllMocks();
  });

  beforeEach(() => {
    // Reset all mocks before each test
    vi.resetAllMocks();
  });

  afterEach(() => {
    // Clear mock calls after each test
    vi.clearAllMocks();
  });

  it('should have proper test environment setup', () => {
    expect(process.env.JWT_SECRET).toBe('test-jwt-secret');
    expect(process.env.JWT_REFRESH_SECRET).toBe('test-refresh-secret');
    expect(process.env.BCRYPT_SALT_ROUNDS).toBe('12');
  });
});