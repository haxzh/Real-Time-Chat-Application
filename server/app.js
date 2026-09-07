const express = require('express');
const app = express();
const cors = require('cors');
const authController = require('./controllers/authController');
const userController = require('./controllers/userController');
const chatController = require('./controllers/chatController');
const messageController = require('./controllers/messageController');

// Allowed Origins
const allowedOrigins = [
  "http://localhost:3000",
  "http://localhost:3001",
  "https://chat-app-client-p3jv.onrender.com",
  "https://real-time-chat-application-phi-topaz.vercel.app"
];

// Express CORS Config
app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps, curl) or matched origins
    if (!origin || allowedOrigins.includes(origin) || process.env.NODE_ENV !== 'production') {
      return callback(null, true);
    }
    return callback(null, true);
  },
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true
}));

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

const server = require('http').createServer(app);

// Socket.io CORS Config
const io = require('socket.io')(server, {
  cors: {
    origin: "*",
    methods: ['GET', 'POST']
  }
});

// Routes
app.use('/api/auth', authController);
app.use('/api/user', userController);
app.use('/api/chat', chatController);
app.use('/api/message', messageController);

let onlineUser = [];

// Socket.io Events
io.on('connection', socket => {
    socket.on('join-room', userid => {
        if (userid) {
            socket.join(userid);
        }
    });

    socket.on('send-message', (message) => {
        if (message && message.members) {
            message.members.forEach(memberId => {
                io.to(memberId).emit('receive-message', message);
                io.to(memberId).emit('set-message-count', message);
            });
        }
    });

    socket.on('clear-unread-messages', data => {
        if (data && data.members) {
            data.members.forEach(memberId => {
                io.to(memberId).emit('message-count-cleared', data);
            });
        }
    });

    socket.on('user-typing', (data) => {
        if (data && data.members) {
            data.members.forEach(memberId => {
                io.to(memberId).emit('started-typing', data);
            });
        }
    });

    socket.on('user-login', userId => {
        if (userId && !onlineUser.includes(userId)) {
            onlineUser.push(userId);
        }
        io.emit('online-users', onlineUser);
    });

    socket.on('user-offline', userId => {
        if (userId) {
            onlineUser = onlineUser.filter(id => id !== userId);
            io.emit('online-users-updated', onlineUser);
        }
    });

    socket.on('disconnect', () => {
        // Keep active users or cleanup if needed
    });
});

module.exports = server;