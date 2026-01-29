const Message = require('../models/message');
const Chat = require('../models/chat');
const User = require('../models/user');
const Sanitizer = require('../utils/sanitizer');
const Logger = require('../utils/logger');

class MessageService {
    // Get all messages for a chat with pagination
    static async getMessages(chatId, page = 1, limit = 50, userId) {
        try {
            const skip = (page - 1) * limit;

            // Get total count
            const total = await Message.countDocuments({
                chatId,
                deletedFor: { $ne: userId },
                deletedForAll: false
            });

            // Get paginated messages
            const messages = await Message.find({
                chatId,
                deletedFor: { $ne: userId },
                deletedForAll: false
            })
                .populate('sender', 'firstname lastname profilePic')
                .populate('replyTo', 'text sender')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit);

            return {
                messages: messages.reverse(),
                total,
                pages: Math.ceil(total / limit),
                currentPage: page
            };
        } catch (error) {
            Logger.error('Error getting messages:', error);
            throw error;
        }
    }

    // Create a new message
    static async createMessage(chatId, sender, text, messageType = 'text', mediaUrl = null) {
        try {
            const sanitizedText = Sanitizer.sanitizeText(text);

            const message = new Message({
                chatId,
                sender,
                text: sanitizedText,
                messageType,
                mediaUrl,
                read: false
            });

            await message.save();
            await message.populate('sender', 'firstname lastname profilePic');

            // Update chat's last message
            await Chat.findByIdAndUpdate(chatId, {
                lastMessage: message._id
            });

            return message;
        } catch (error) {
            Logger.error('Error creating message:', error);
            throw error;
        }
    }

    // Add reaction to a message
    static async addReaction(messageId, userId, emoji) {
        try {
            const message = await Message.findById(messageId);
            if (!message) throw new Error('Message not found');

            // Check if user already reacted with this emoji
            const existingReaction = message.reactions.find(
                r => r.userId.toString() === userId.toString() && r.emoji === emoji
            );

            if (!existingReaction) {
                message.reactions.push({
                    userId,
                    emoji,
                    createdAt: new Date()
                });
                await message.save();
            }

            return message;
        } catch (error) {
            Logger.error('Error adding reaction:', error);
            throw error;
        }
    }

    // Remove reaction from a message
    static async removeReaction(messageId, userId, emoji) {
        try {
            const message = await Message.findByIdAndUpdate(
                messageId,
                {
                    $pull: {
                        reactions: { userId, emoji }
                    }
                },
                { new: true }
            );

            return message;
        } catch (error) {
            Logger.error('Error removing reaction:', error);
            throw error;
        }
    }

    // Reply to a message
    static async replyToMessage(messageId, chatId, sender, text, quotedSenderName) {
        try {
            const quotedMessage = await Message.findById(messageId);
            if (!quotedMessage) throw new Error('Message to reply not found');

            const sanitizedText = Sanitizer.sanitizeText(text);
            const quotedText = quotedMessage.text.substring(0, 100);

            const replyMessage = new Message({
                chatId,
                sender,
                text: sanitizedText,
                messageType: 'text',
                replyTo: messageId,
                quotedText,
                quotedSenderName
            });

            await replyMessage.save();
            await replyMessage.populate('sender', 'firstname lastname profilePic');

            return replyMessage;
        } catch (error) {
            Logger.error('Error replying to message:', error);
            throw error;
        }
    }

    // Edit a message
    static async editMessage(messageId, newText, editTime = 900000) { // 15 min default
        try {
            const message = await Message.findById(messageId);
            if (!message) throw new Error('Message not found');

            // Check if message can be edited (within time limit)
            const timeSinceCreation = Date.now() - new Date(message.createdAt).getTime();
            if (timeSinceCreation > editTime) {
                throw new Error('Message can no longer be edited');
            }

            const sanitizedText = Sanitizer.sanitizeText(newText);
            message.text = sanitizedText;
            message.editedAt = new Date();
            message.editedCount = (message.editedCount || 0) + 1;

            await message.save();
            return message;
        } catch (error) {
            Logger.error('Error editing message:', error);
            throw error;
        }
    }

    // Delete message for current user
    static async deleteMessageForMe(messageId, userId) {
        try {
            const message = await Message.findByIdAndUpdate(
                messageId,
                {
                    $addToSet: { deletedFor: userId }
                },
                { new: true }
            );

            return message;
        } catch (error) {
            Logger.error('Error deleting message for me:', error);
            throw error;
        }
    }

    // Delete message for everyone
    static async deleteMessageForAll(messageId) {
        try {
            const message = await Message.findByIdAndUpdate(
                messageId,
                {
                    deletedForAll: true,
                    text: 'This message was deleted'
                },
                { new: true }
            );

            return message;
        } catch (error) {
            Logger.error('Error deleting message for all:', error);
            throw error;
        }
    }

    // Mark message as read
    static async markAsRead(messageId, userId) {
        try {
            const message = await Message.findByIdAndUpdate(
                messageId,
                {
                    $addToSet: { readBy: { userId, readAt: new Date() } },
                    read: true
                },
                { new: true }
            );

            return message;
        } catch (error) {
            Logger.error('Error marking message as read:', error);
            throw error;
        }
    }

    // Mark as delivered
    static async markAsDelivered(messageId, userId) {
        try {
            const message = await Message.findByIdAndUpdate(
                messageId,
                {
                    $addToSet: { deliveredTo: userId }
                },
                { new: true }
            );

            return message;
        } catch (error) {
            Logger.error('Error marking message as delivered:', error);
            throw error;
        }
    }

    // Search messages in a chat
    static async searchMessages(chatId, searchText, userId) {
        try {
            const messages = await Message.find({
                chatId,
                text: { $regex: searchText, $options: 'i' },
                deletedFor: { $ne: userId },
                deletedForAll: false
            })
                .populate('sender', 'firstname lastname profilePic')
                .sort({ createdAt: -1 })
                .limit(50);

            return messages;
        } catch (error) {
            Logger.error('Error searching messages:', error);
            throw error;
        }
    }

    // Get message with all details
    static async getMessageDetails(messageId) {
        try {
            const message = await Message.findById(messageId)
                .populate('sender', 'firstname lastname profilePic email')
                .populate('reactions.userId', 'firstname lastname')
                .populate('readBy.userId', 'firstname lastname profilePic')
                .populate('deliveredTo', 'firstname lastname profilePic');

            return message;
        } catch (error) {
            Logger.error('Error getting message details:', error);
            throw error;
        }
    }
}

module.exports = MessageService;
