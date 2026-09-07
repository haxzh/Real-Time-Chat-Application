const router = require('express').Router();
const authMiddleware = require('./../middlewares/authMiddleware');
const Chat = require('./../models/chat');
const Message = require('./../models/message');

router.post('/create-new-chat', authMiddleware, async (req, res) => {
    try {
        const { members } = req.body;
        if (!members || !Array.isArray(members) || members.length < 2) {
            return res.status(400).send({
                message: "Members array is required with at least 2 members",
                success: false
            });
        }

        // Check if chat between these exact members already exists
        let existingChat = await Chat.findOne({
            members: { $all: members, $size: members.length }
        }).populate('members').populate('lastMessage');

        if (existingChat) {
            return res.status(200).send({
                message: "Chat retrieved successfully",
                success: true,
                data: existingChat
            });
        }

        const chat = new Chat({ members, unreadMessageCount: 0 });
        const savedChat = await chat.save();
        const populatedChat = await Chat.findById(savedChat._id).populate('members').populate('lastMessage');

        res.status(201).send({
            message: "Chat created successfully",
            success: true,
            data: populatedChat
        });
    } catch (error) {
        res.status(400).send({
            message: error.message,
            success: false
        });
    }
});

router.get('/get-all-chats', authMiddleware, async (req, res) => {
    try {
        const allChats = await Chat.find({ members: { $in: [req.userId] } })
            .populate('members')
            .populate('lastMessage')
            .sort({ updatedAt: -1 });

        res.status(200).send({
            message: "Chats fetched successfully",
            success: true,
            data: allChats
        });
    } catch (error) {
        res.status(400).send({
            message: error.message,
            success: false
        });
    }
});

router.post('/clear-unread-messages', authMiddleware, async (req, res) => {
    try {
        const { chatId } = req.body;
        if (!chatId) {
            return res.status(400).send({
                message: "Chat ID is required",
                success: false
            });
        }

        const chat = await Chat.findById(chatId);
        if (!chat) {
            return res.status(404).send({
                message: "No Chat found with given chat ID.",
                success: false
            });
        }

        const updatedChat = await Chat.findByIdAndUpdate(
            chatId,
            { unreadMessageCount: 0 },
            { new: true }
        ).populate('members').populate('lastMessage');

        // Update read property in message collection
        await Message.updateMany(
            { chatId: chatId, read: false },
            { read: true }
        );

        res.status(200).send({
            message: "Unread messages cleared successfully",
            success: true,
            data: updatedChat
        });
    } catch (error) {
        res.status(400).send({
            message: error.message,
            success: false
        });
    }
});

module.exports = router;