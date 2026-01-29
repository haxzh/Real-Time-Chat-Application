const Chat = require('../models/chat');
const User = require('../models/user');
const Message = require('../models/message');
const Logger = require('../utils/logger');

class ChatService {
    // Get or create one-to-one chat
    static async getOrCreateChat(userId1, userId2) {
        try {
            let chat = await Chat.findOne({
                isGroup: false,
                members: { $all: [userId1, userId2], $size: 2 }
            })
                .populate('members', 'firstname lastname profilePic status')
                .populate('lastMessage');

            if (!chat) {
                // Create new chat
                chat = new Chat({
                    members: [userId1, userId2],
                    isGroup: false,
                    unreadCounts: new Map([[userId1, 0], [userId2, 0]])
                });
                await chat.save();
                await chat.populate('members', 'firstname lastname profilePic status');
            }

            return chat;
        } catch (error) {
            Logger.error('Error getting or creating chat:', error);
            throw error;
        }
    }

    // Get all chats for a user
    static async getUserChats(userId, page = 1, limit = 20) {
        try {
            const skip = (page - 1) * limit;

            const chats = await Chat.find({
                members: userId,
                archived: false
            })
                .populate('members', 'firstname lastname profilePic status')
                .populate('lastMessage')
                .sort({ updatedAt: -1 })
                .skip(skip)
                .limit(limit);

            const total = await Chat.countDocuments({
                members: userId
            });

            return {
                chats,
                total,
                pages: Math.ceil(total / limit),
                currentPage: page
            };
        } catch (error) {
            Logger.error('Error getting user chats:', error);
            throw error;
        }
    }

    // Create a group chat
    static async createGroupChat(groupName, members, adminId) {
        try {
            const chat = new Chat({
                members,
                isGroup: true,
                groupInfo: {
                    name: groupName,
                    admin: adminId,
                    members: members.map(userId => ({
                        userId,
                        joinedAt: new Date(),
                        role: userId.toString() === adminId.toString() ? 'admin' : 'member'
                    }))
                }
            });

            await chat.save();
            await chat.populate('members', 'firstname lastname profilePic status');

            return chat;
        } catch (error) {
            Logger.error('Error creating group chat:', error);
            throw error;
        }
    }

    // Add member to group
    static async addGroupMember(chatId, userId) {
        try {
            const chat = await Chat.findByIdAndUpdate(
                chatId,
                {
                    $addToSet: { members: userId },
                    $push: { 'groupInfo.members': {
                        userId,
                        joinedAt: new Date(),
                        role: 'member'
                    }}
                },
                { new: true }
            ).populate('members', 'firstname lastname profilePic');

            return chat;
        } catch (error) {
            Logger.error('Error adding group member:', error);
            throw error;
        }
    }

    // Remove member from group
    static async removeGroupMember(chatId, userId) {
        try {
            const chat = await Chat.findByIdAndUpdate(
                chatId,
                {
                    $pull: {
                        members: userId,
                        'groupInfo.members': { userId }
                    }
                },
                { new: true }
            ).populate('members', 'firstname lastname profilePic');

            return chat;
        } catch (error) {
            Logger.error('Error removing group member:', error);
            throw error;
        }
    }

    // Update group info
    static async updateGroupInfo(chatId, updates) {
        try {
            const allowedUpdates = ['name', 'description', 'icon'];
            const groupUpdate = {};

            allowedUpdates.forEach(field => {
                if (updates[field]) {
                    groupUpdate[`groupInfo.${field}`] = updates[field];
                }
            });

            const chat = await Chat.findByIdAndUpdate(
                chatId,
                { $set: groupUpdate },
                { new: true }
            ).populate('members', 'firstname lastname profilePic');

            return chat;
        } catch (error) {
            Logger.error('Error updating group info:', error);
            throw error;
        }
    }

    // Update unread count for a user
    static async updateUnreadCount(chatId, userId, count) {
        try {
            const chat = await Chat.findById(chatId);
            if (!chat) throw new Error('Chat not found');

            chat.unreadCounts.set(userId.toString(), count);
            await chat.save();

            return chat;
        } catch (error) {
            Logger.error('Error updating unread count:', error);
            throw error;
        }
    }

    // Mark all messages as read
    static async markChatAsRead(chatId, userId) {
        try {
            // Update all unread messages in this chat for this user
            await Message.updateMany(
                {
                    chatId,
                    read: false,
                    sender: { $ne: userId }
                },
                {
                    $addToSet: { readBy: { userId, readAt: new Date() } },
                    read: true
                }
            );

            // Reset unread count
            const chat = await Chat.findById(chatId);
            if (chat) {
                chat.unreadCounts.set(userId.toString(), 0);
                await chat.save();
            }

            return chat;
        } catch (error) {
            Logger.error('Error marking chat as read:', error);
            throw error;
        }
    }

    // Mute notifications for a chat
    static async muteChat(chatId, durationMs) {
        try {
            const muteTill = new Date(Date.now() + durationMs);
            const chat = await Chat.findByIdAndUpdate(
                chatId,
                { mutedTill },
                { new: true }
            );

            return chat;
        } catch (error) {
            Logger.error('Error muting chat:', error);
            throw error;
        }
    }

    // Unmute chat
    static async unmuteChat(chatId) {
        try {
            const chat = await Chat.findByIdAndUpdate(
                chatId,
                { $unset: { mutedTill: 1 } },
                { new: true }
            );

            return chat;
        } catch (error) {
            Logger.error('Error unmuting chat:', error);
            throw error;
        }
    }

    // Archive chat
    static async archiveChat(chatId) {
        try {
            const chat = await Chat.findByIdAndUpdate(
                chatId,
                { archived: true },
                { new: true }
            );

            return chat;
        } catch (error) {
            Logger.error('Error archiving chat:', error);
            throw error;
        }
    }

    // Pin a message
    static async pinMessage(chatId, messageId) {
        try {
            const chat = await Chat.findByIdAndUpdate(
                chatId,
                {
                    $addToSet: { pinnedMessages: messageId }
                },
                { new: true }
            );

            return chat;
        } catch (error) {
            Logger.error('Error pinning message:', error);
            throw error;
        }
    }

    // Delete chat
    static async deleteChat(chatId) {
        try {
            // Delete all messages in the chat
            await Message.deleteMany({ chatId });

            // Delete the chat
            const result = await Chat.findByIdAndDelete(chatId);

            return result;
        } catch (error) {
            Logger.error('Error deleting chat:', error);
            throw error;
        }
    }
}

module.exports = ChatService;
