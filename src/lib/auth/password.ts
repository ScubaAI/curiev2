import bcrypt from 'bcryptjs';

/**
 * Password Utilities
 * 
 * Provides secure password hashing, verification, and validation
 * using bcrypt with configurable salt rounds.
 */

// Configuration
const SALT_ROUNDS = parseInt(process.env.BCRYPT_SALT_ROUNDS || '12', 10);

// Password validation requirements
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 128;
const REQUIRE_UPPERCASE = true;
const REQUIRE_LOWERCASE = true;
const REQUIRE_NUMBERS = true;
const REQUIRE_SPECIAL_CHARS = true;

// Types
export interface PasswordValidationResult {
  valid: boolean;
  errors: string[];
  strength: 'weak' | 'medium' | 'strong' | 'very-strong';
}

export interface PasswordRequirements {
  minLength: number;
  maxLength: number;
  requireUppercase: boolean;
  requireLowercase: boolean;
  requireNumbers: boolean;
  requireSpecialChars: boolean;
}

/**
 * Hashes a password using bcrypt
 * 
 * @param password - The plain text password to hash
 * @returns Promise resolving to the hashed password
 * @throws Error if password is empty or hashing fails
 */
export async function hashPassword(password: string): Promise<string> {
  if (!password || password.length === 0) {
    throw new Error('Password cannot be empty');
  }

  try {
    const salt = await bcrypt.genSalt(SALT_ROUNDS);
    const hash = await bcrypt.hash(password, salt);
    return hash;
  } catch (error) {
    throw new Error(`Failed to hash password: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Verifies a password against a hash
 * 
 * @param password - The plain text password to verify
 * @param hash - The bcrypt hash to compare against
 * @returns Promise resolving to true if password matches, false otherwise
 */
export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  if (!password || !hash) {
    return false;
  }

  try {
    return await bcrypt.compare(password, hash);
  } catch (error) {
    console.error('Password verification error:', error);
    return false;
  }
}

/**
 * Validates password strength against requirements
 * 
 * @param password - The password to validate
 * @returns Validation result with errors and strength rating
 */
export function validatePasswordStrength(password: string): PasswordValidationResult {
  const errors: string[] = [];
  let score = 0;

  // Check minimum length
  if (password.length < MIN_PASSWORD_LENGTH) {
    errors.push(`Password must be at least ${MIN_PASSWORD_LENGTH} characters long`);
  } else {
    score += 1;
  }

  // Check maximum length
  if (password.length > MAX_PASSWORD_LENGTH) {
    errors.push(`Password must not exceed ${MAX_PASSWORD_LENGTH} characters`);
  }

  // Check for uppercase letters
  if (REQUIRE_UPPERCASE && !/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  } else if (/[A-Z]/.test(password)) {
    score += 1;
  }

  // Check for lowercase letters
  if (REQUIRE_LOWERCASE && !/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  } else if (/[a-z]/.test(password)) {
    score += 1;
  }

  // Check for numbers
  if (REQUIRE_NUMBERS && !/\d/.test(password)) {
    errors.push('Password must contain at least one number');
  } else if (/\d/.test(password)) {
    score += 1;
  }

  // Check for special characters
  const specialCharsRegex = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/;
  if (REQUIRE_SPECIAL_CHARS && !specialCharsRegex.test(password)) {
    errors.push('Password must contain at least one special character');
  } else if (specialCharsRegex.test(password)) {
    score += 1;
  }

  // Bonus points for longer passwords
  if (password.length >= 12) {
    score += 1;
  }
  if (password.length >= 16) {
    score += 1;
  }

  // Calculate strength
  let strength: PasswordValidationResult['strength'];
  if (score <= 2) {
    strength = 'weak';
  } else if (score <= 4) {
    strength = 'medium';
  } else if (score <= 6) {
    strength = 'strong';
  } else {
    strength = 'very-strong';
  }

  return {
    valid: errors.length === 0,
    errors,
    strength,
  };
}

/**
 * Gets the current password requirements configuration
 * 
 * @returns Password requirements object
 */
export function getPasswordRequirements(): PasswordRequirements {
  return {
    minLength: MIN_PASSWORD_LENGTH,
    maxLength: MAX_PASSWORD_LENGTH,
    requireUppercase: REQUIRE_UPPERCASE,
    requireLowercase: REQUIRE_LOWERCASE,
    requireNumbers: REQUIRE_NUMBERS,
    requireSpecialChars: REQUIRE_SPECIAL_CHARS,
  };
}

/**
 * Generates a random password that meets all requirements
 * 
 * @param length - Desired password length (default: 16)
 * @returns A randomly generated password
 */
export function generateRandomPassword(length: number = 16): string {
  const uppercaseChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const lowercaseChars = 'abcdefghijklmnopqrstuvwxyz';
  const numberChars = '0123456789';
  const specialChars = '!@#$%^&*()_+-=[]{}|;:,.<>?';

  const allChars = uppercaseChars + lowercaseChars + numberChars + specialChars;
  
  let password = '';
  
  // Ensure at least one character from each required category
  password += uppercaseChars[Math.floor(Math.random() * uppercaseChars.length)];
  password += lowercaseChars[Math.floor(Math.random() * lowercaseChars.length)];
  password += numberChars[Math.floor(Math.random() * numberChars.length)];
  password += specialChars[Math.floor(Math.random() * specialChars.length)];
  
  // Fill the rest with random characters
  for (let i = password.length; i < length; i++) {
    password += allChars[Math.floor(Math.random() * allChars.length)];
  }
  
  // Shuffle the password
  return password
    .split('')
    .sort(() => Math.random() - 0.5)
    .join('');
}

/**
 * Checks if a password needs to be rehashed
 * Useful when salt rounds configuration changes
 * 
 * @param hash - The existing hash to check
 * @returns True if rehashing is recommended
 */
export function needsRehash(hash: string): boolean {
  try {
    const rounds = bcrypt.getRounds(hash);
    return rounds < SALT_ROUNDS;
  } catch {
    return true;
  }
}

/**
 * Validates and hashes a password in one step
 * 
 * @param password - The plain text password to validate and hash
 * @returns Object containing the hash or validation errors
 */
export async function validateAndHashPassword(
  password: string
): Promise<{ success: boolean; hash?: string; errors?: string[] }> {
  const validation = validatePasswordStrength(password);
  
  if (!validation.valid) {
    return { success: false, errors: validation.errors };
  }
  
  try {
    const hash = await hashPassword(password);
    return { success: true, hash };
  } catch (error) {
    return { 
      success: false, 
      errors: [`Failed to hash password: ${error instanceof Error ? error.message : 'Unknown error'}`] 
    };
  }
}

export default {
  hashPassword,
  verifyPassword,
  validatePasswordStrength,
  getPasswordRequirements,
  generateRandomPassword,
  needsRehash,
  validateAndHashPassword,
};
