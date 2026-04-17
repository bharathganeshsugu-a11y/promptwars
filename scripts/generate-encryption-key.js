#!/usr/bin/env node
/**
 * Generate Encryption Master Key
 * 
 * Usage: npm run generate-encryption-key
 * Output: 32-character hex string suitable for ENCRYPTION_MASTER_KEY
 */

import crypto from "crypto";

const key = crypto.randomBytes(32).toString("hex");
console.log("\n🔐 Generated Encryption Master Key:\n");
console.log(key);
console.log("\n📋 Add this to your .env.local:\n");
console.log(`ENCRYPTION_MASTER_KEY=${key}`);
console.log("\n⚠️  IMPORTANT:");
console.log("1. Keep this key secret - do NOT commit to git");
console.log("2. Use same key in development, staging, and production");
console.log("3. For Cloud Run: Store in GCP Secret Manager");
console.log("4. For backups: Save this key securely\n");
