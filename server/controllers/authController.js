const router = require('express').Router();
const User = require('./../models/user');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Signup Route
router.post('/signup', async (req, res) => {
    try {
        const user = await User.findOne({ email: req.body.email });
        if (user) {
            return res.status(400).send({
                message: "User already exists",
                success: false
            });
        }
        const hashedPassword = await bcrypt.hash(req.body.password, 10);
        req.body.password = hashedPassword;
        const newUser = new User(req.body);
        await newUser.save();
        res.status(201).send({
            message: "User created successfully",
            success: true
        });
    } catch (error) {
        res.status(500).send({
            message: error.message,
            success: false
        });
    }
});

// Login Route
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).send({
                message: "Email and password are required.",
                success: false
            });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).send({ message: "User not found", success: false });
        }

        if (!user.password || typeof user.password !== "string") {
            return res.status(400).send({
                message: "Invalid user account credentials.",
                success: false
            });
        }

        const isValid = await bcrypt.compare(password, user.password);
        if (!isValid) {
            return res.status(400).send({ message: "Invalid password", success: false });
        }

        const secretKey = process.env.SECRET_KEY || 'chat-app-server';

        const token = jwt.sign(
            { userId: user._id },
            secretKey,
            { expiresIn: '1d' }
        );
        res.status(200).send({ message: "Login successful", success: true, token });
    } catch (error) {
        res.status(500).send({
            message: error.message,
            success: false
        });
    }
});

module.exports = router;