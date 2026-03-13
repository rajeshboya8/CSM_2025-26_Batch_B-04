const crypto = require("crypto");

/**
 * Generate a temporary hash code derived from blockchain certificate hash
 * 24-hour validity period
 */
class TemporaryHashCodeService {
  /**
   * Generate a temporary hash code FROM blockchain certificate hash
   * @param {String} blockchainCertificateHash - The certificate hash stored on blockchain
   * @returns {Object} { code, expiresAt }
   */
  static generateHashCode(blockchainCertificateHash) {
    // If no blockchain hash provided, use random (fallback)
    if (!blockchainCertificateHash) {
      const code = crypto.randomBytes(24).toString("hex").toUpperCase();
      const expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + 24);
      return { code, expiresAt, expiryDuration: 24 * 60 * 60 * 1000 };
    }

    // Generate from blockchain hash + timestamp
    const timestamp = Date.now().toString();
    const combined = blockchainCertificateHash + timestamp;
    
    // Hash the combination using SHA256
    const code = crypto
      .createHash("sha256")
      .update(combined)
      .digest("hex")
      .substring(0, 64)
      .toUpperCase();
    
    // Set expiry to 24 hours from now
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24);
    
    return {
      code,
      expiresAt,
      expiryDuration: 24 * 60 * 60 * 1000, // 24 hours in milliseconds
      derivedFrom: "blockchain"
    };
  }

  /**
   * Validate if hash code is still valid
   * @param {Date} expiresAt - Expiry timestamp
   * @returns {Boolean} true if hash is valid (not expired)
   */
  static isHashValid(expiresAt) {
    return new Date() <= new Date(expiresAt);
  }

  /**
   * Get remaining validity time in seconds
   * @param {Date} expiresAt - Expiry timestamp
   * @returns {Number} Remaining seconds (0 if expired)
   */
  static getRemainingValidity(expiresAt) {
    const remaining = new Date(expiresAt) - new Date();
    return remaining > 0 ? Math.floor(remaining / 1000) : 0;
  }

  /**
   * Format hash code for display (groups of 4 chars)
   * @param {String} code - Raw hash code
   * @returns {String} Formatted code (e.g., "A1B2-C3D4-E5F6-...")
   */
  static formatHashForDisplay(code) {
    return code.replace(/(.{4})/g, "$1-").slice(0, -1);
  }

  /**
   * Clean hash code for validation (remove formatting)
   * @param {String} formattedCode - Formatted code with dashes
   * @returns {String} Clean code without dashes
   */
  static cleanHashCode(formattedCode) {
    return formattedCode.replace(/-/g, "").toUpperCase();
  }

  /**
   * Verify hash code format
   * @param {String} code - Code to verify
   * @returns {Boolean} true if format is valid
   */
  static isValidHashFormat(code) {
    // Remove dashes and check length/characters
    const cleaned = code.replace(/-/g, "").toUpperCase();
    return /^[A-F0-9]{32}$/.test(cleaned);
  }
}

module.exports = TemporaryHashCodeService;
