const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
    chatId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'chats',
        required: true,
        index: true
    },
    sender: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'users',
        required: true
    },
    text: {
        type: String,
        default: ''
    },
    messageType: {
        type: String,
        enum: ['text', 'image', 'video', 'audio', 'file', 'group_action'],
        default: 'text'
    },
    mediaUrl: {
        type: String,
        default: null
    },
    mediaThumbnail: {
        type: String,
        default: null
    },
    mediaSize: {
        type: Number,
        default: null
    },
    reactions: [{
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'users'
        },
        emoji: String,
        createdAt: {
            type: Date,
            default: Date.now
        }
    }],
    replyTo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Messages',
        default: null
    },
    quotedText: {
        type: String,
        default: null
    },
    quotedSenderName: {
        type: String,
        default: null
    },
    editedAt: Date,
    editedCount: {
        type: Number,
        default: 0
    },
    deletedFor: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'users'
    }],
    deletedForAll: {
        type: Boolean,
        default: false
    },
    readBy: [{
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'users'
        },
        readAt: {
            type: Date,
            default: Date.now
        }
    }],
    deliveredTo: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'users'
    }],
    read: {
        type: Boolean,
        default: false,
        index: true
    }
}, { timestamps: true });

messageSchema.index({ chatId: 1, createdAt: -1 });
messageSchema.index({ sender: 1 });
messageSchema.index({ read: 1 });

module.exports = mongoose.model('Messages', messageSchema);