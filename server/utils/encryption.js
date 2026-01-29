const crypto = require('crypto');

// Basic E2E Encryption utilities (Educational Implementation)
// For production, use proper libraries like tweetnacl.js or libsodium

class EncryptionUtils {
    // Generate a random encryption key
    static generateEncryptionKey() {
        return crypto.randomBytes(32).toString('hex');
    }

    // Simple message encryption (AES-256-CBC)
    static encryptMessage(message, key) {
        try {
            const keyBuffer = Buffer.from(key, 'hex');
            const iv = crypto.randomBytes(16);
            const cipher = crypto.createCipheriv('aes-256-cbc', keyBuffer, iv);
            
            let encrypted = cipher.update(message, 'utf-8', 'hex');
            encrypted += cipher.final('hex');
            
            // Return IV + encrypted message
            return iv.toString('hex') + ':' + encrypted;
        } catch (error) {
            console.error('Encryption error:', error);
            return null;
        }
    }

    // Simple message decryption
    static decryptMessage(encryptedMessage, key) {
        try {
            const [ivHex, encrypted] = encryptedMessage.split(':');
            const keyBuffer = Buffer.from(key, 'hex');
            const iv = Buffer.from(ivHex, 'hex');
            
            const decipher = crypto.createDecipheriv('aes-256-cbc', keyBuffer, iv);
            let decrypted = decipher.update(encrypted, 'hex', 'utf-8');
            decrypted += decipher.final('utf-8');
            
            return decrypted;
        } catch (error) {
            console.error('Decryption error:', error);
            return null;
        }
    }

    // Hash a message (for verification)
    static hashMessage(message) {
        return crypto
            .createHash('sha256')
            .update(message)
            .digest('hex');
    }

    // Generate a random token
    static generateToken(length = 32) {
        return crypto.randomBytes(length).toString('hex');
    }
}

module.exports = EncryptionUtils;
