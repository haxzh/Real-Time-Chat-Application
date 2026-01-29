const User = require('../models/user');
const Sanitizer = require('../utils/sanitizer');
const Logger = require('../utils/logger');
const bcrypt = require('bcryptjs');

class UserService {
    // Get user by ID
    static async getUserById(userId) {
        try {
            const user = await User.findById(userId).select('-password');
            return user;
        } catch (error) {
            Logger.error('Error getting user:', error);
            throw error;
        }
    }

    // Update user profile
    static async updateUserProfile(userId, updates) {
        try {
            const allowedUpdates = ['firstname', 'lastname', 'bio', 'phone', 'country', 'profilePic'];
            const updateObj = {};

            allowedUpdates.forEach(field => {
                if (updates[field] !== undefined) {
                    updateObj[field] = field.includes('Pic') ? updates[field] : Sanitizer.sanitizeText(updates[field]);
                }
            });

            const user = await User.findByIdAndUpdate(
                userId,
                updateObj,
                { new: true }
            ).select('-password');

            return user;
        } catch (error) {
            Logger.error('Error updating user profile:', error);
            throw error;
        }
    }

    // Update user status
    static async updateUserStatus(userId, status) {
        try {
            const validStatuses = ['online', 'offline', 'away'];
            if (!validStatuses.includes(status)) {
                throw new Error('Invalid status');
            }

            const user = await User.findByIdAndUpdate(
                userId,
                {
                    status,
                    lastSeen: status === 'offline' ? new Date() : null
                },
                { new: true }
            ).select('-password');

            return user;
        } catch (error) {
            Logger.error('Error updating user status:', error);
            throw error;
        }
    }

    // Update user preferences
    static async updatePreferences(userId, preferences) {
        try {
            const validPreferences = ['theme', 'notificationSound', 'notifications', 'hideOnlineStatus'];
            const updateObj = {};

            validPreferences.forEach(pref => {
                if (preferences[pref] !== undefined) {
                    updateObj[`preferences.${pref}`] = preferences[pref];
                }
            });

            const user = await User.findByIdAndUpdate(
                userId,
                updateObj,
                { new: true }
            ).select('-password');

            return user;
        } catch (error) {
            Logger.error('Error updating preferences:', error);
            throw error;
        }
    }

    // Block a user
    static async blockUser(userId, blockedUserId) {
        try {
            const user = await User.findByIdAndUpdate(
                userId,
                {
                    $addToSet: { blockedUsers: blockedUserId }
                },
                { new: true }
            ).select('-password');

            return user;
        } catch (error) {
            Logger.error('Error blocking user:', error);
            throw error;
        }
    }

    // Unblock a user
    static async unblockUser(userId, blockedUserId) {
        try {
            const user = await User.findByIdAndUpdate(
                userId,
                {
                    $pull: { blockedUsers: blockedUserId }
                },
                { new: true }
            ).select('-password');

            return user;
        } catch (error) {
            Logger.error('Error unblocking user:', error);
            throw error;
        }
    }

    // Get blocked users
    static async getBlockedUsers(userId) {
        try {
            const user = await User.findById(userId).populate('blockedUsers', 'firstname lastname profilePic');
            return user.blockedUsers;
        } catch (error) {
            Logger.error('Error getting blocked users:', error);
            throw error;
        }
    }

    // Check if user is blocked
    static async isUserBlocked(userId, otherUserId) {
        try {
            const user = await User.findById(userId);
            return user.blockedUsers.includes(otherUserId);
        } catch (error) {
            Logger.error('Error checking if user is blocked:', error);
            throw error;
        }
    }

    // Search users
    static async searchUsers(searchText, limit = 20) {
        try {
            const users = await User.find({
                $or: [
                    { firstname: { $regex: searchText, $options: 'i' } },
                    { lastname: { $regex: searchText, $options: 'i' } },
                    { email: { $regex: searchText, $options: 'i' } }
                ]
            })
                .select('-password')
                .limit(limit);

            return users;
        } catch (error) {
            Logger.error('Error searching users:', error);
            throw error;
        }
    }

    // Change password
    static async changePassword(userId, oldPassword, newPassword) {
        try {
            const user = await User.findById(userId);
            if (!user) throw new Error('User not found');

            // Verify old password
            const isValid = await bcrypt.compare(oldPassword, user.password);
            if (!isValid) throw new Error('Old password is incorrect');

            // Hash new password
            const hashedPassword = await bcrypt.hash(newPassword, 10);
            user.password = hashedPassword;
            await user.save();

            return { success: true, message: 'Password changed successfully' };
        } catch (error) {
            Logger.error('Error changing password:', error);
            throw error;
        }
    }

    // Get user with presence info (for online status)
    static async getUserWithPresence(userId) {
        try {
            const user = await User.findById(userId).select('-password');
            return {
                ...user.toObject(),
                isOnline: user.status === 'online'
            };
        } catch (error) {
            Logger.error('Error getting user with presence:', error);
            throw error;
        }
    }
}

module.exports = UserService;
