const route = require('express').Router();
const Chat = require('./../models/chat');
const Messages = require('./../models/message');
const authMiddleware = require('./../middlewares/authMiddleware');

route.post('/new-message', authMiddleware, async (req, res) => {
    try {
        const { chatId, sender, text, image } = req.body;
        if (!chatId) {
            return res.status(400).send({
                message: 'Chat ID is required',
                success: false
            });
        }

        const newMessage = new Messages({
            chatId,
            sender: sender || req.userId,
            text: text || '',
            mediaUrl: image || null,
            // also maintain text/image field compatibility for client
            ...(image && { image })
        });
        const savedMessage = await newMessage.save();

        await Chat.findByIdAndUpdate(chatId, {
            lastMessage: savedMessage._id,
            $inc: { unreadMessageCount: 1 }
        });

        res.status(201).send({
            message: 'Message sent successfully',
            success: true,
            data: savedMessage
        });
    } catch (error) {
        res.status(400).send({
            message: error.message,
            success: false
        });
    }
});

route.get('/get-all-message/:chatId', authMiddleware, async (req, res) => {
    try {
        const allMessages = await Messages.find({ chatId: req.params.chatId })
            .sort({ createdAt: 1 });

        res.status(200).send({
            message: 'Messages fetched successfully',
            success: true,
            data: allMessages
        });
    } catch (error) {
        res.status(400).send({
            message: error.message,
            success: false
        });
    }
});

module.exports = route;