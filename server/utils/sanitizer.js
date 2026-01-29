// Input sanitization to prevent XSS and injection attacks
class Sanitizer {
    // Remove HTML/script tags
    static sanitizeText(text) {
        if (typeof text !== 'string') return '';
        
        return text
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#x27;')
            .trim();
    }

    // Sanitize email
    static sanitizeEmail(email) {
        return email.toLowerCase().trim();
    }

    // Sanitize user object
    static sanitizeUser(user) {
        return {
            _id: user._id,
            firstname: this.sanitizeText(user.firstname),
            lastname: this.sanitizeText(user.lastname),
            email: this.sanitizeEmail(user.email),
            profilePic: user.profilePic,
            status: user.status
        };
    }

    // Remove dangerous fields from object
    static removeFields(obj, fieldsToRemove = ['password', '__v']) {
        const sanitized = { ...obj.toObject ? obj.toObject() : obj };
        fieldsToRemove.forEach(field => delete sanitized[field]);
        return sanitized;
    }

    // Sanitize chat data
    static sanitizeMessage(message) {
        const sanitized = {
            _id: message._id,
            chatId: message.chatId,
            sender: message.sender,
            text: this.sanitizeText(message.text),
            messageType: message.messageType,
            mediaUrl: message.mediaUrl,
            reactions: message.reactions,
            replyTo: message.replyTo,
            editedAt: message.editedAt,
            readBy: message.readBy,
            deliveredTo: message.deliveredTo,
            createdAt: message.createdAt,
            updatedAt: message.updatedAt
        };
        return sanitized;
    }
}

module.exports = Sanitizer;
