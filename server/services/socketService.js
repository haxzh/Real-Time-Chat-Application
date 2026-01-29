const Logger = require('../utils/logger');

// Socket.io handlers and events
class SocketService {
    constructor(io) {
        this.io = io;
        this.onlineUsers = new Map(); // userId -> socketId mapping
    }

    // Register socket event handlers
    registerHandlers() {
        this.io.on('connection', (socket) => {
            Logger.info(`User connected with socket ID: ${socket.id}`);

            // User joins their personal room (for private messages)
            socket.on('join-room', (userId) => {
                socket.join(userId);
                this.onlineUsers.set(userId, socket.id);
                Logger.info(`User ${userId} joined room`);

                // Notify all users that someone came online
                this.io.emit('user-online', { userId, status: 'online' });
            });

            // User goes offline
            socket.on('disconnect', () => {
                // Find userId from onlineUsers map
                let offlineUserId = null;
                this.onlineUsers.forEach((socketId, userId) => {
                    if (socketId === socket.id) {
                        offlineUserId = userId;
                    }
                });

                if (offlineUserId) {
                    this.onlineUsers.delete(offlineUserId);
                    this.io.emit('user-offline', { userId: offlineUserId, status: 'offline' });
                    Logger.info(`User ${offlineUserId} went offline`);
                }
            });

            // New message sent
            socket.on('send-message', (messageData) => {
                // messageData = { chatId, sender, text, recipients, timestamp }
                const { recipients, chatId, sender } = messageData;

                // Send to all recipients
                recipients.forEach(recipientId => {
                    this.io.to(recipientId).emit('receive-message', {
                        ...messageData,
                        deliveredAt: new Date()
                    });
                });

                Logger.info(`Message sent from ${sender} to chat ${chatId}`);
            });

            // Message read receipt
            socket.on('mark-as-read', (readData) => {
                const { messageId, recipients, senderId } = readData;

                // Notify sender that message was read
                this.io.to(senderId).emit('message-read', {
                    messageId,
                    readAt: new Date()
                });
            });

            // Message delivered receipt
            socket.on('message-delivered', (deliveredData) => {
                const { messageId, senderId } = deliveredData;

                this.io.to(senderId).emit('message-delivered', {
                    messageId,
                    deliveredAt: new Date()
                });
            });

            // Typing indicator
            socket.on('user-typing', (typingData) => {
                const { chatId, userId, isTyping } = typingData;

                // Send to all users in the chat except sender
                this.io.to(chatId).emit('user-typing', {
                    userId,
                    isTyping,
                    chatId
                });
            });

            // Reaction added
            socket.on('reaction-added', (reactionData) => {
                const { messageId, userId, emoji, recipients } = reactionData;

                recipients.forEach(recipientId => {
                    this.io.to(recipientId).emit('reaction-added', {
                        messageId,
                        userId,
                        emoji,
                        addedAt: new Date()
                    });
                });
            });

            // Reaction removed
            socket.on('reaction-removed', (reactionData) => {
                const { messageId, userId, emoji, recipients } = reactionData;

                recipients.forEach(recipientId => {
                    this.io.to(recipientId).emit('reaction-removed', {
                        messageId,
                        userId,
                        emoji
                    });
                });
            });

            // Message edited
            socket.on('message-edited', (editData) => {
                const { messageId, newText, recipients } = editData;

                recipients.forEach(recipientId => {
                    this.io.to(recipientId).emit('message-edited', {
                        messageId,
                        newText,
                        editedAt: new Date()
                    });
                });
            });

            // Message deleted
            socket.on('message-deleted', (deleteData) => {
                const { messageId, recipients, deletedForAll } = deleteData;

                recipients.forEach(recipientId => {
                    this.io.to(recipientId).emit('message-deleted', {
                        messageId,
                        deletedForAll,
                        deletedAt: new Date()
                    });
                });
            });

            // User online status update
            socket.on('update-user-status', (statusData) => {
                const { userId, status } = statusData;
                this.io.emit('user-status-updated', {
                    userId,
                    status,
                    updatedAt: new Date()
                });
            });

            // Get online users list
            socket.on('get-online-users', () => {
                const onlineUsers = Array.from(this.onlineUsers.keys());
                socket.emit('online-users', onlineUsers);
            });

            // Call initiated (for future video/audio call feature)
            socket.on('initiate-call', (callData) => {
                const { recipientId, callerId, callType } = callData;
                this.io.to(recipientId).emit('incoming-call', {
                    callerId,
                    callType,
                    initiatedAt: new Date()
                });
            });

            // Call ended
            socket.on('call-ended', (callData) => {
                const { senderId, recipients } = callData;
                recipients.forEach(recipientId => {
                    this.io.to(recipientId).emit('call-ended', {
                        endedAt: new Date()
                    });
                });
            });

            // Error handler
            socket.on('error', (error) => {
                Logger.error(`Socket error for ${socket.id}:`, error);
            });
        });
    }

    // Emit event to specific user
    emitToUser(userId, event, data) {
        this.io.to(userId).emit(event, data);
    }

    // Emit event to specific chat/room
    emitToChat(chatId, event, data) {
        this.io.to(chatId).emit(event, data);
    }

    // Broadcast to all users
    broadcastToAll(event, data) {
        this.io.emit(event, data);
    }

    // Get online users count
    getOnlineUsersCount() {
        return this.onlineUsers.size;
    }

    // Check if user is online
    isUserOnline(userId) {
        return this.onlineUsers.has(userId);
    }
}

module.exports = SocketService;
