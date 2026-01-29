
// const mongoose  = require('mongoose');

// const userSchema = new mongoose.Schema({
//     firstname: {
//         type: String,
//         required: true
//     },
//     lastname: {
//         type: String,
//         required: true
//     },
//     email: {
//         type: String,
//         required: true,
//         // unique: true
//     },
//     password: {
//         type: String,
//         required: true,
//         // select: false,
//         // minlength: 8
//     },
//     ProfilePic: {
//         type: String,
//         required: false
//     }
// }, { timestamps: true });


// module.exports = mongoose.model('users', userSchema);


const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    firstname: {
        type: String,
        required: true,
        trim: true
    },
    lastname: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        index: true
    },
    password: {
        type: String,
        required: true,
        minlength: 6
    },
    profilePic: {
        type: String,
        default: null
    },
    bio: {
        type: String,
        default: '',
        maxlength: 150
    },
    status: {
        type: String,
        enum: ['online', 'offline', 'away'],
        default: 'offline'
    },
    lastSeen: {
        type: Date,
        default: null
    },
    phone: {
        type: String,
        default: null
    },
    country: {
        type: String,
        default: null
    },
    blockedUsers: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'users'
    }],
    preferences: {
        theme: {
            type: String,
            enum: ['light', 'dark'],
            default: 'light'
        },
        notificationSound: {
            type: Boolean,
            default: true
        },
        notifications: {
            type: String,
            enum: ['all', 'important', 'none'],
            default: 'all'
        },
        hideOnlineStatus: {
            type: Boolean,
            default: false
        }
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, { timestamps: true });

userSchema.index({ email: 1 });
userSchema.index({ createdAt: -1 });

module.exports = mongoose.model('users', userSchema);