const router = require('express').Router();
const User = require('./../models/user');
const authMiddleware = require('./../middlewares/authMiddleware');
const cloudinary = require('./../cloudinary');

router.get('/get-logged-user', authMiddleware, async (req, res) => {
    try {
        const user = await User.findOne({ _id: req.userId }).select('-password');
        if (!user) {
            return res.status(404).send({
                message: "User not found",
                success: false
            });
        }

        res.status(200).send({
            message: "User fetched successfully",
            success: true,
            data: user
        });
    } catch (error) {
        res.status(400).send({
            message: error.message,
            success: false
        });
    }
});

router.get('/get-all-user', authMiddleware, async (req, res) => {
    try {
        const allUsers = await User.find({ _id: { $ne: req.userId } }).select('-password');

        res.status(200).send({
            message: "Users fetched successfully",
            success: true,
            data: allUsers
        });
    } catch (error) {
        res.status(400).send({
            message: error.message,
            success: false
        });
    }
});

router.post('/upload-profile-pic', authMiddleware, async (req, res) => {
    try {
        const image = req.body.image;
        const targetUserId = req.body.userId || req.userId;

        if (!image) {
            return res.status(400).send({
                message: "Image is required",
                success: false
            });
        }

        // Upload image to Cloudinary
        const uploadedImage = await cloudinary.uploader.upload(image, {
            folder: 'quick-chat'
        });

        // Update user model with new profile picture URL
        const updatedUser = await User.findByIdAndUpdate(
            targetUserId,
            { profilePic: uploadedImage.secure_url },
            { new: true }
        ).select('-password');

        res.status(200).send({
            message: 'Profile picture uploaded successfully',
            success: true,
            data: updatedUser
        });
    } catch (error) {
        res.status(500).send({
            message: error.message,
            success: false
        });
    }
});

module.exports = router;



