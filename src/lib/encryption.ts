import crypto from "crypto";

/**
 * Encryption Utility Module
 * Implements AES-256-GCM encryption for PII data
 *
 * Security:
 * - Algorithm: AES-256-GCM (authenticated encryption)
 * - Key derivation: PBKDF2 with 100,000 iterations
 * - IV: 16-byte random for each encryption
 * - Auth tag: 16-byte authentication tag
 */

const ALGORITHM = "aes-256-gcm";
const KEY_LENGTH = 32; // 256 bits
const IV_LENGTH = 16; // 128 bits
const SALT_LENGTH = 16;
const ITERATIONS = 100000;
const DIGEST = "sha256";

/**
 * Generates encryption key from master key and salt
 */
function deriveKey(masterKey: string, salt: Buffer): Buffer {
  return crypto.pbkdf2Sync(masterKey, salt, ITERATIONS, KEY_LENGTH, DIGEST);
}

/**
 * Encrypts data using AES-256-GCM
 *
 * Returns: {
 *   iv: random initialization vector (hex)
 *   salt: random salt for key derivation (hex)
 *   encryptedData: encrypted payload (hex)
 *   authTag: authentication tag (hex)
 * }
 */
export function encryptData(data: any, masterKey: string): string {
  try {
    // Validate inputs
    if (!masterKey || masterKey.length < 16) {
      throw new Error(
        "Master key must be at least 16 characters (use a strong key)"
      );
    }

    // Generate random salt and IV
    const salt = crypto.randomBytes(SALT_LENGTH);
    const iv = crypto.randomBytes(IV_LENGTH);

    // Derive key from master key and salt
    const key = deriveKey(masterKey, salt);

    // Create cipher
    const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

    // Convert data to JSON string if object
    const plaintext =
      typeof data === "string" ? data : JSON.stringify(data);

    // Encrypt
    let encrypted = cipher.update(plaintext, "utf8", "hex");
    encrypted += cipher.final("hex");

    // Get authentication tag
    const authTag = cipher.getAuthTag();

    // Return encrypted package
    const encryptedPackage = {
      iv: iv.toString("hex"),
      salt: salt.toString("hex"),
      encryptedData: encrypted,
      authTag: authTag.toString("hex"),
    };

    return JSON.stringify(encryptedPackage);
  } catch (error) {
    throw new Error(
      `Encryption failed: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}

/**
 * Decrypts data encrypted with encryptData()
 */
export function decryptData(encryptedPackage: string, masterKey: string): any {
  try {
    // Validate inputs
    if (!masterKey || masterKey.length < 16) {
      throw new Error("Invalid master key");
    }

    // Parse encrypted package
    let pkg: {
      iv: string;
      salt: string;
      encryptedData: string;
      authTag: string;
    };
    try {
      pkg = JSON.parse(encryptedPackage);
    } catch {
      throw new Error("Invalid encrypted package format");
    }

    // Validate package structure
    if (!pkg.iv || !pkg.salt || !pkg.encryptedData || !pkg.authTag) {
      throw new Error("Incomplete encrypted package");
    }

    // Reconstruct buffers from hex strings
    const iv = Buffer.from(pkg.iv, "hex");
    const salt = Buffer.from(pkg.salt, "hex");
    const authTag = Buffer.from(pkg.authTag, "hex");

    // Derive same key using same salt
    const key = deriveKey(masterKey, salt);

    // Create decipher
    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
    decipher.setAuthTag(authTag);

    // Decrypt
    let decrypted = decipher.update(pkg.encryptedData, "hex", "utf8");
    decrypted += decipher.final("utf8");

    // Try to parse as JSON, fall back to string
    try {
      return JSON.parse(decrypted);
    } catch {
      return decrypted;
    }
  } catch (error) {
    throw new Error(
      `Decryption failed: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}

/**
 * Generate a random encryption key (for initial setup)
 * Use output as ENCRYPTION_MASTER_KEY in .env.local
 */
export function generateMasterKey(): string {
  return crypto.randomBytes(32).toString("hex");
}

/**
 * Hash sensitive data for audit logging
 * (without decryption possibility)
 */
export function hashData(data: string): string {
  return crypto.createHash("sha256").update(data).digest("hex");
}

/**
 * Validate encryption key format
 */
export function isValidMasterKey(key: string): boolean {
  // Should be at least 32 hex characters (16 bytes) or 16+ plain characters
  return (
    (key.length >= 32 && /^[a-f0-9]{32,}$/i.test(key)) ||
    key.length >= 16
  );
}
