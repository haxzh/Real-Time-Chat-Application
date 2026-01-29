const router = require('express').Router();
const MessageService = require('../services/messageService');
const ChatService = require('../services/chatService');
const authMiddleware = require('../middlewares/authMiddleware');
const { successResponse, errorResponse } = require('../utils/errorResponse');
const Logger = require('../utils/logger');

// Get messages for a chat (paginated)
router.get('/:chatId', authMiddleware, async (req, res) => {
    try {
        const { page = 1, limit = 50 } = req.query;
        const { chatId } = req.params;
        const userId = req.userId; // From auth middleware

        const result = await MessageService.getMessages(chatId, page, limit, userId);

        return res.status(200).json(successResponse(
            'Messages retrieved successfully',
            result,
            200
        ));
    } catch (error) {
        Logger.error('Error getting messages:', error);
        return res.status(500).json(
            errorResponse('Failed to get messages', 500, 'GET_MESSAGES_ERROR')
        );
    }
});

// Send a message
router.post('/send', authMiddleware, async (req, res) => {
    try {
        const { chatId, text, messageType = 'text', mediaUrl } = req.body;
        const senderId = req.userId;

        // Validation
        if (!chatId || !text.trim()) {
            return res.status(400).json(
                errorResponse('Chat ID and message text are required', 400, 'VALIDATION_ERROR')
            );
        }

        const message = await MessageService.createMessage(
            chatId,
            senderId,
            text,
            messageType,
            mediaUrl
        );

        return res.status(201).json(successResponse(
            'Message sent successfully',
            message,
            201
        ));
    } catch (error) {
        Logger.error('Error sending message:', error);
        return res.status(500).json(
            errorResponse('Failed to send message', 500, 'SEND_MESSAGE_ERROR')
        );
    }
});

// Add reaction to message
router.post('/:messageId/reaction', authMiddleware, async (req, res) => {
    try {
        const { messageId } = req.params;
        const { emoji } = req.body;
        const userId = req.userId;

        if (!emoji) {
            return res.status(400).json(
                errorResponse('Emoji is required', 400, 'VALIDATION_ERROR')
            );
        }

        const message = await MessageService.addReaction(messageId, userId, emoji);

        return res.status(200).json(successResponse(
            'Reaction added successfully',
            message,
            200
        ));
    } catch (error) {
        Logger.error('Error adding reaction:', error);
        return res.status(500).json(
            errorResponse('Failed to add reaction', 500, 'REACTION_ERROR')
        );
    }
});

// Remove reaction from message
router.delete('/:messageId/reaction', authMiddleware, async (req, res) => {
    try {
        const { messageId } = req.params;
        const { emoji } = req.body;
        const userId = req.userId;

        const message = await MessageService.removeReaction(messageId, userId, emoji);

        return res.status(200).json(successResponse(
            'Reaction removed successfully',
            message,
            200
        ));
    } catch (error) {
        Logger.error('Error removing reaction:', error);
        return res.status(500).json(
            errorResponse('Failed to remove reaction', 500, 'REACTION_ERROR')
        );
    }
});

// Reply to message
router.post('/:messageId/reply', authMiddleware, async (req, res) => {
    try {
        const { messageId } = req.params;
        const { chatId, text, quotedSenderName } = req.body;
        const senderId = req.userId;

        if (!chatId || !text.trim()) {
            return res.status(400).json(
                errorResponse('Chat ID and reply text are required', 400, 'VALIDATION_ERROR')
            );
        }

        const replyMessage = await MessageService.replyToMessage(
            messageId,
            chatId,
            senderId,
            text,
            quotedSenderName
        );

        return res.status(201).json(successResponse(
            'Reply sent successfully',
            replyMessage,
            201
        ));
    } catch (error) {
        Logger.error('Error replying to message:', error);
        return res.status(500).json(
            errorResponse('Failed to send reply', 500, 'REPLY_ERROR')
        );
    }
});

// Edit message
router.put('/:messageId/edit', authMiddleware, async (req, res) => {
    try {
        const { messageId } = req.params;
        const { text } = req.body;

        if (!text.trim()) {
            return res.status(400).json(
                errorResponse('Message text is required', 400, 'VALIDATION_ERROR')
            );
        }

        const message = await MessageService.editMessage(messageId, text);

        return res.status(200).json(successResponse(
            'Message edited successfully',
            message,
            200
        ));
    } catch (error) {
        Logger.error('Error editing message:', error);
        return res.status(500).json(
            errorResponse('Failed to edit message', 500, 'EDIT_ERROR')
        );
    }
});

// Delete message for me
router.delete('/:messageId/delete-for-me', authMiddleware, async (req, res) => {
    try {
        const { messageId } = req.params;
        const userId = req.userId;

        const message = await MessageService.deleteMessageForMe(messageId, userId);

        return res.status(200).json(successResponse(
            'Message deleted for you',
            message,
            200
        ));
    } catch (error) {
        Logger.error('Error deleting message:', error);
        return res.status(500).json(
            errorResponse('Failed to delete message', 500, 'DELETE_ERROR')
        );
    }
});

// Delete message for all
router.delete('/:messageId/delete-for-all', authMiddleware, async (req, res) => {
    try {
        const { messageId } = req.params;

        const message = await MessageService.deleteMessageForAll(messageId);

        return res.status(200).json(successResponse(
            'Message deleted for everyone',
            message,
            200
        ));
    } catch (error) {
        Logger.error('Error deleting message for all:', error);
        return res.status(500).json(
            errorResponse('Failed to delete message', 500, 'DELETE_ERROR')
        );
    }
});

// Mark message as read
router.post('/:messageId/mark-read', authMiddleware, async (req, res) => {
    try {
        const { messageId } = req.params;
        const userId = req.userId;

        const message = await MessageService.markAsRead(messageId, userId);

        return res.status(200).json(successResponse(
            'Message marked as read',
            message,
            200
        ));
    } catch (error) {
        Logger.error('Error marking message as read:', error);
        return res.status(500).json(
            errorResponse('Failed to mark as read', 500, 'MARK_READ_ERROR')
        );
    }
});

// Search messages
router.get('/:chatId/search', authMiddleware, async (req, res) => {
    try {
        const { chatId } = req.params;
        const { q } = req.query;
        const userId = req.userId;

        if (!q) {
            return res.status(400).json(
                errorResponse('Search query is required', 400, 'VALIDATION_ERROR')
            );
        }

        const messages = await MessageService.searchMessages(chatId, q, userId);

        return res.status(200).json(successResponse(
            'Messages searched successfully',
            messages,
            200
        ));
    } catch (error) {
        Logger.error('Error searching messages:', error);
        return res.status(500).json(
            errorResponse('Failed to search messages', 500, 'SEARCH_ERROR')
        );
    }
});

module.exports = router;
