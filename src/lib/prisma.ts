import { PrismaClient } from '@prisma/client';

/**
 * Prisma Client Singleton
 * 
 * Prevents multiple PrismaClient instances in development mode due to
 * Next.js hot reloading. In production, a single instance is created.
 * 
 * Connection pooling considerations:
 * - Use connection pooling in production via DATABASE_URL
 * - Example: postgresql://user:pass@host:5432/db?pgbouncer=true
 * - Set appropriate pool size: ?connection_limit=10
 */

// Global type declaration for Prisma client
declare global {
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined;
}

/**
 * Prisma client instance
 * Uses globalThis to maintain a single instance across hot reloads in development
 */
export const prisma =
  globalThis.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' 
      ? ['query', 'error', 'warn'] 
      : ['error'],
    // Connection pooling options can be configured via DATABASE_URL
    // For serverless environments, consider:
    // datasources: {
    //   db: {
    //     url: process.env.DATABASE_URL,
    //   },
    // },
  });

// Prevent multiple instances in development
if (process.env.NODE_ENV !== 'production') {
  globalThis.prisma = prisma;
}

/**
 * Graceful shutdown handler
 * Ensures database connections are properly closed on application termination
 */
export async function disconnectPrisma(): Promise<void> {
  await prisma.$disconnect();
}

/**
 * Health check for database connection
 * Useful for monitoring and startup health checks
 */
export async function checkDatabaseConnection(): Promise<boolean> {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return true;
  } catch (error) {
    console.error('Database connection failed:', error);
    return false;
  }
}

/**
 * Transaction helper with retry logic
 * Useful for handling connection issues and deadlocks
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  delayMs: number = 100
): Promise<T> {
  let lastError: Error | undefined;
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;
      
      // Check if error is retryable (connection issues, deadlocks)
      const isRetryable = 
        error instanceof Error && 
        (error.message.includes('Connection') || 
         error.message.includes('deadlock') ||
         error.message.includes('timeout'));
      
      if (!isRetryable || attempt === maxRetries) {
        throw error;
      }
      
      // Exponential backoff
      await new Promise(resolve => 
        setTimeout(resolve, delayMs * Math.pow(2, attempt - 1))
      );
    }
  }
  
  throw lastError;
}

export default prisma;
