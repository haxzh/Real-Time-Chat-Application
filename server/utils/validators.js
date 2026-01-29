// Input validators for security
const Validators = {
    // Email validation
    isValidEmail: (email) => {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    },

    // Password validation (min 6 chars, at least 1 letter and 1 number)
    isValidPassword: (password) => {
        const regex = /^(?=.*[a-zA-Z])(?=.*\d).{6,}$/;
        return regex.test(password);
    },

    // Username/Name validation (3-50 chars, only letters and numbers)
    isValidName: (name) => {
        const regex = /^[a-zA-Z\s]{2,50}$/;
        return regex.test(name);
    },

    // Phone number validation (basic)
    isValidPhone: (phone) => {
        const regex = /^[\d\s\-\+\(\)]{7,20}$/;
        return regex.test(phone);
    },

    // Message text validation
    isValidMessage: (text, minLength = 1, maxLength = 5000) => {
        return text && text.trim().length >= minLength && text.length <= maxLength;
    },

    // Group name validation
    isValidGroupName: (name) => {
        return name && name.trim().length >= 1 && name.length <= 100;
    },

    // Validate ObjectId (MongoDB)
    isValidObjectId: (id) => {
        const objectIdRegex = /^[0-9a-fA-F]{24}$/;
        return objectIdRegex.test(id);
    },

    // File size validation (in MB)
    isValidFileSize: (sizeInBytes, maxMB = 25) => {
        return sizeInBytes <= maxMB * 1024 * 1024;
    },

    // Allowed file types
    isValidFileType: (mimeType) => {
        const allowed = [
            'image/jpeg', 'image/png', 'image/gif', 'image/webp',
            'video/mp4', 'video/webm',
            'audio/mpeg', 'audio/wav', 'audio/ogg',
            'application/pdf',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        ];
        return allowed.includes(mimeType);
    }
};

module.exports = Validators;
