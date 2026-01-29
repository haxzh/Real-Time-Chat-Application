const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
    recipientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'users',
        required: true,
        index: true
    },
    senderId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'users',
        required: true
    },
    messageId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Messages'
    },
    chatId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'chats'
    },
    type: {
        type: String,
        enum: ['message', 'group_invite', 'group_update', 'user_action'],
        default: 'message'
    },
    title: String,
    content: String,
    isRead: {
        type: Boolean,
        default: false,
        index: true
    },
    data: mongoose.Schema.Types.Mixed // Store additional data
}, { timestamps: true });

notificationSchema.index({ recipientId: 1, createdAt: -1 });
notificationSchema.index({ recipientId: 1, isRead: 1 });

module.exports = mongoose.model('Notification', notificationSchema);
