import jwt, { JwtPayload, SignOptions } from 'jsonwebtoken';
import { prisma } from '../prisma';

/**
 * Session Management Utilities
 * 
 * Provides JWT-based session management with secure token generation,
 * validation, and expiration handling.
 */

// Configuration
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'your-refresh-secret-key-change-in-production';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '15m';
const JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '7d';
const SESSION_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days in milliseconds

// Types
export interface SessionPayload {
  userId: string;
  email: string;
  role: string;
  iat?: number;
  exp?: number;
}

export interface TokenResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  tokenType: 'Bearer';
}

export interface SessionData {
  id: string;
  userId: string;
  token: string;
  expiresAt: Date;
  createdAt: Date;
  userAgent?: string | null;
  ipAddress?: string | null;
}

export interface CreateSessionOptions {
  userAgent?: string;
  ipAddress?: string;
}

/**
 * Creates a new session for a user
 * Generates both access token and refresh token
 * 
 * @param userId - The user's unique identifier
 * @param options - Optional session metadata (userAgent, ipAddress)
 * @returns TokenResponse with access and refresh tokens
 */
export async function createSession(
  userId: string,
  options: CreateSessionOptions = {}
): Promise<TokenResponse> {
  // Fetch user data for token payload
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, role: true },
  });

  if (!user) {
    throw new Error('User not found');
  }

  // Create token payload
  const payload: SessionPayload = {
    userId: user.id,
    email: user.email,
    role: user.role,
  };

  // Generate access token
  const signOptions: SignOptions = {
    expiresIn: JWT_EXPIRES_IN,
    issuer: 'curie-health',
    audience: 'curie-health-users',
  };

  const accessToken = jwt.sign(payload, JWT_SECRET, signOptions);

  // Generate refresh token with longer expiration
  const refreshSignOptions: SignOptions = {
    expiresIn: JWT_REFRESH_EXPIRES_IN,
    issuer: 'curie-health',
    audience: 'curie-health-refresh',
  };

  const refreshToken = jwt.sign(
    { userId: user.id },
    JWT_REFRESH_SECRET,
    refreshSignOptions
  );

  // Calculate expiration time in seconds
  const expiresIn = parseExpirationTime(JWT_EXPIRES_IN);

  // Store session in database
  const expiresAt = new Date(Date.now() + SESSION_MAX_AGE_MS);
  
  await prisma.session.create({
    data: {
      userId: user.id,
      token: refreshToken,
      expiresAt,
      userAgent: options.userAgent,
      ipAddress: options.ipAddress,
    },
  });

  return {
    accessToken,
    refreshToken,
    expiresIn,
    tokenType: 'Bearer',
  };
}

/**
 * Retrieves session data from a refresh token
 * 
 * @param token - The refresh token to look up
 * @returns Session data or null if not found
 */
export async function getSession(token: string): Promise<SessionData | null> {
  const session = await prisma.session.findUnique({
    where: { token },
    include: {
      user: {
        select: { id: true, email: true, role: true },
      },
    },
  });

  if (!session) {
    return null;
  }

  // Check if session has expired
  if (session.expiresAt < new Date()) {
    await deleteSession(token);
    return null;
  }

  return {
    id: session.id,
    userId: session.userId,
    token: session.token,
    expiresAt: session.expiresAt,
    createdAt: session.createdAt,
    userAgent: session.userAgent,
    ipAddress: session.ipAddress,
  };
}

/**
 * Invalidates a session by deleting it from the database
 * 
 * @param token - The refresh token to invalidate
 */
export async function deleteSession(token: string): Promise<void> {
  try {
    await prisma.session.delete({
      where: { token },
    });
  } catch (error) {
    // Session might not exist, which is fine
    console.warn('Session deletion warning:', error);
  }
}

/**
 * Validates if a session is active and the access token is valid
 * 
 * @param token - The access token to validate
 * @returns Session payload if valid, null otherwise
 */
export function validateSession(token: string): SessionPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET, {
      issuer: 'curie-health',
      audience: 'curie-health-users',
    }) as JwtPayload & SessionPayload;

    return {
      userId: decoded.userId,
      email: decoded.email,
      role: decoded.role,
      iat: decoded.iat,
      exp: decoded.exp,
    };
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      console.warn('Token expired:', error.expiredAt);
    } else if (error instanceof jwt.JsonWebTokenError) {
      console.warn('Invalid token:', error.message);
    }
    return null;
  }
}

/**
 * Validates a refresh token and generates new access token
 * 
 * @param refreshToken - The refresh token to validate
 * @returns New TokenResponse or null if invalid
 */
export async function refreshSession(
  refreshToken: string
): Promise<TokenResponse | null> {
  try {
    // Verify refresh token
    const decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET, {
      issuer: 'curie-health',
      audience: 'curie-health-refresh',
    }) as JwtPayload;

    // Check if session exists in database
    const session = await getSession(refreshToken);
    if (!session) {
      return null;
    }

    // Generate new tokens
    return await createSession(decoded.userId);
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      // Clean up expired session
      await deleteSession(refreshToken);
    }
    return null;
  }
}

/**
 * Deletes all sessions for a user (useful for logout all devices)
 * 
 * @param userId - The user's unique identifier
 */
export async function deleteAllUserSessions(userId: string): Promise<void> {
  await prisma.session.deleteMany({
    where: { userId },
  });
}

/**
 * Extracts token from Authorization header
 * 
 * @param authHeader - The Authorization header value
 * @returns The token string or null
 */
export function extractBearerToken(authHeader: string | null): string | null {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.slice(7);
}

/**
 * Parses expiration time string to seconds
 * 
 * @param expiresIn - Time string like '15m', '7d', '1h'
 * @returns Time in seconds
 */
function parseExpirationTime(expiresIn: string): number {
  const unit = expiresIn.slice(-1);
  const value = parseInt(expiresIn.slice(0, -1), 10);

  switch (unit) {
    case 's':
      return value;
    case 'm':
      return value * 60;
    case 'h':
      return value * 60 * 60;
    case 'd':
      return value * 24 * 60 * 60;
    default:
      return 900; // Default 15 minutes
  }
}

/**
 * Gets remaining time until token expiration
 * 
 * @param token - The access token
 * @returns Remaining time in seconds, or 0 if expired/invalid
 */
export function getTokenRemainingTime(token: string): number {
  try {
    const decoded = jwt.decode(token) as JwtPayload;
    if (!decoded || !decoded.exp) {
      return 0;
    }
    
    const remainingMs = decoded.exp * 1000 - Date.now();
    return Math.max(0, Math.floor(remainingMs / 1000));
  } catch {
    return 0;
  }
}

export default {
  createSession,
  getSession,
  deleteSession,
  validateSession,
  refreshSession,
  deleteAllUserSessions,
  extractBearerToken,
  getTokenRemainingTime,
};
