import crypto from 'crypto';

/**
 * HIPAA-Compliant Encryption Utilities
 * 
 * Provides AES-256-GCM encryption for sensitive data at rest.
 * Compliant with HIPAA Security Rule requirements for:
 * - Encryption (§ 164.312(a)(2)(iv))
 * - Integrity controls (§ 164.312(c)(1))
 * - Transmission security (§ 164.312(e)(1))
 * 
 * Uses Node.js crypto module with AES-256-GCM for:
 * - Confidentiality (encryption)
 * - Integrity (authentication tag)
 * - Authenticity (additional authenticated data)
 */

// Configuration
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || '';
const ENCRYPTION_ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 16; // 128 bits for GCM
const AUTH_TAG_LENGTH = 16; // 128 bits
const SALT_LENGTH = 64; // 512 bits for key derivation

// Types
export interface EncryptedData {
  ciphertext: string;
  iv: string;
  authTag: string;
  salt?: string;
}

export interface EncryptionOptions {
  includeSalt?: boolean;
  additionalData?: string;
}

/**
 * Validates that the encryption key is properly configured
 * 
 * @throws Error if encryption key is not configured or invalid
 */
function validateEncryptionKey(): void {
  if (!ENCRYPTION_KEY) {
    throw new Error('ENCRYPTION_KEY environment variable is not set');
  }
  
  if (ENCRYPTION_KEY.length < 32) {
    throw new Error('ENCRYPTION_KEY must be at least 32 characters long');
  }
}

/**
 * Derives a cryptographic key from the master key and salt
 * 
 * @param salt - Salt for key derivation
 * @returns Derived key as Buffer
 */
function deriveKey(salt: Buffer): Buffer {
  return crypto.pbkdf2Sync(
    ENCRYPTION_KEY,
    salt,
    100000, // Iterations (OWASP recommendation)
    32, // Key length (256 bits)
    'sha512'
  );
}

/**
 * Encrypts sensitive data using AES-256-GCM
 * 
 * @param data - Plain text data to encrypt
 * @param options - Encryption options
 * @returns Encrypted data as base64 string (format: salt:iv:authTag:ciphertext)
 * @throws Error if encryption fails
 */
export function encrypt(data: string, options: EncryptionOptions = {}): string {
  validateEncryptionKey();

  try {
    // Generate salt for key derivation
    const salt = crypto.randomBytes(SALT_LENGTH);
    
    // Derive encryption key
    const key = deriveKey(salt);
    
    // Generate initialization vector
    const iv = crypto.randomBytes(IV_LENGTH);
    
    // Create cipher
    const cipher = crypto.createCipheriv(ENCRYPTION_ALGORITHM, key, iv, {
      authTagLength: AUTH_TAG_LENGTH,
    });
    
    // Add additional authenticated data if provided
    if (options.additionalData) {
      cipher.setAAD(Buffer.from(options.additionalData, 'utf8'));
    }
    
    // Encrypt data
    const encrypted = Buffer.concat([
      cipher.update(data, 'utf8'),
      cipher.final(),
    ]);
    
    // Get authentication tag
    const authTag = cipher.getAuthTag();
    
    // Format: salt:iv:authTag:ciphertext (all base64)
    const parts = [
      salt.toString('base64'),
      iv.toString('base64'),
      authTag.toString('base64'),
      encrypted.toString('base64'),
    ];
    
    return parts.join(':');
  } catch (error) {
    throw new Error(`Encryption failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Decrypts data encrypted with AES-256-GCM
 * 
 * @param encryptedData - Encrypted data string (format: salt:iv:authTag:ciphertext)
 * @param options - Decryption options (must match encryption options)
 * @returns Decrypted plain text
 * @throws Error if decryption fails or authentication fails
 */
export function decrypt(encryptedData: string, options: EncryptionOptions = {}): string {
  validateEncryptionKey();

  try {
    // Parse encrypted data
    const parts = encryptedData.split(':');
    
    if (parts.length !== 4) {
      throw new Error('Invalid encrypted data format');
    }
    
    const [saltB64, ivB64, authTagB64, ciphertextB64] = parts;
    
    const salt = Buffer.from(saltB64, 'base64');
    const iv = Buffer.from(ivB64, 'base64');
    const authTag = Buffer.from(authTagB64, 'base64');
    const ciphertext = Buffer.from(ciphertextB64, 'base64');
    
    // Derive decryption key
    const key = deriveKey(salt);
    
    // Create decipher
    const decipher = crypto.createDecipheriv(ENCRYPTION_ALGORITHM, key, iv, {
      authTagLength: AUTH_TAG_LENGTH,
    });
    
    // Set authentication tag
    decipher.setAuthTag(authTag);
    
    // Add additional authenticated data if provided
    if (options.additionalData) {
      decipher.setAAD(Buffer.from(options.additionalData, 'utf8'));
    }
    
    // Decrypt data
    const decrypted = Buffer.concat([
      decipher.update(ciphertext),
      decipher.final(),
    ]);
    
    return decrypted.toString('utf8');
  } catch (error) {
    if (error instanceof Error && error.message.includes('Unsupported state')) {
      throw new Error('Decryption failed: Authentication tag verification failed');
    }
    throw new Error(`Decryption failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Encrypts a JSON object
 * 
 * @param obj - Object to encrypt
 * @param options - Encryption options
 * @returns Encrypted data string
 */
export function encryptObject<T>(obj: T, options: EncryptionOptions = {}): string {
  const jsonString = JSON.stringify(obj);
  return encrypt(jsonString, options);
}

/**
 * Decrypts data to a JSON object
 * 
 * @param encryptedData - Encrypted data string
 * @param options - Decryption options
 * @returns Decrypted and parsed object
 * @throws Error if decryption or parsing fails
 */
export function decryptObject<T>(encryptedData: string, options: EncryptionOptions = {}): T {
  const jsonString = decrypt(encryptedData, options);
  
  try {
    return JSON.parse(jsonString) as T;
  } catch (error) {
    throw new Error(`Failed to parse decrypted data: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Generates a secure random encryption key
 * Useful for generating the ENCRYPTION_KEY environment variable
 * 
 * @returns Base64 encoded 256-bit key
 */
export function generateEncryptionKey(): string {
  return crypto.randomBytes(32).toString('base64');
}

/**
 * Hashes data using SHA-256
 * Useful for creating deterministic identifiers from sensitive data
 * 
 * @param data - Data to hash
 * @returns Hex encoded hash
 */
export function hashData(data: string): string {
  return crypto.createHash('sha256').update(data).digest('hex');
}

/**
 * Creates an HMAC signature
 * Useful for verifying data integrity
 * 
 * @param data - Data to sign
 * @param secret - Secret key (defaults to ENCRYPTION_KEY)
 * @returns Hex encoded HMAC
 */
export function createHmac(data: string, secret: string = ENCRYPTION_KEY): string {
  if (!secret) {
    throw new Error('Secret key is required for HMAC');
  }
  return crypto.createHmac('sha256', secret).update(data).digest('hex');
}

/**
 * Verifies an HMAC signature
 * 
 * @param data - Original data
 * @param hmac - HMAC to verify
 * @param secret - Secret key (defaults to ENCRYPTION_KEY)
 * @returns True if HMAC is valid
 */
export function verifyHmac(data: string, hmac: string, secret: string = ENCRYPTION_KEY): boolean {
  const expectedHmac = createHmac(data, secret);
  return crypto.timingSafeEqual(
    Buffer.from(expectedHmac, 'hex'),
    Buffer.from(hmac, 'hex')
  );
}

/**
 * Generates a secure random token
 * 
 * @param length - Token length in bytes (default: 32)
 * @returns Hex encoded random token
 */
export function generateSecureToken(length: number = 32): string {
  return crypto.randomBytes(length).toString('hex');
}

/**
 * Masks sensitive data for logging
 * Shows first and last characters with asterisks in between
 * 
 * @param data - Sensitive data to mask
 * @param visibleChars - Number of characters to show at start and end
 * @returns Masked string
 */
export function maskSensitiveData(data: string, visibleChars: number = 2): string {
  if (data.length <= visibleChars * 2) {
    return '*'.repeat(data.length);
  }
  
  const start = data.slice(0, visibleChars);
  const end = data.slice(-visibleChars);
  const middle = '*'.repeat(data.length - visibleChars * 2);
  
  return `${start}${middle}${end}`;
}

/**
 * Checks if encryption is properly configured
 * 
 * @returns True if encryption key is set and valid
 */
export function isEncryptionConfigured(): boolean {
  try {
    validateEncryptionKey();
    return true;
  } catch {
    return false;
  }
}

export default {
  encrypt,
  decrypt,
  encryptObject,
  decryptObject,
  generateEncryptionKey,
  hashData,
  createHmac,
  verifyHmac,
  generateSecureToken,
  maskSensitiveData,
  isEncryptionConfigured,
};
