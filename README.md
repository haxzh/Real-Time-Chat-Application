# ⚡ QuickChat — Real-Time MERN Chat Application

<div align="center">

![QuickChat Banner](https://img.shields.io/badge/QuickChat-Real--Time%20Messaging-6366f1?style=for-the-badge&logo=socket.io&logoColor=white)

[![React](https://img.shields.io/badge/React-18.x-61dafb?style=flat-square&logo=react&logoColor=black)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express.js-4.x-000000?style=flat-square&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas%20%2F%20Local-47a248?style=flat-square&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Socket.IO](https://img.shields.io/badge/Socket.IO-4.x-010101?style=flat-square&logo=socketdotio&logoColor=white)](https://socket.io/)
[![Redux Toolkit](https://img.shields.io/badge/Redux%20Toolkit-1.9+-764abc?style=flat-square&logo=redux&logoColor=white)](https://redux-toolkit.js.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](LICENSE)

An ultra-modern, high-performance, full-stack real-time chat application powered by **MongoDB, Express.js, React.js, Node.js, and Socket.IO**. Designed with a stunning **dark glassmorphic UI**, vibrant gradient aesthetics, instant message delivery, live presence indicators, and rich multimedia sharing.

[Key Features](#-features) • [Architecture](#-architecture) • [Tech Stack](#-tech-stack) • [Installation & Setup](#-installation--setup) • [API Reference](#-api-endpoints) • [Socket Events](#-socketio-events)

</div>

---

## ✨ Features

- **⚡ Real-Time Instant Messaging**: Low-latency bidirectional communication powered by Socket.IO.
- **🟢 Live Online/Offline Presence**: Real-time user status with pulsing online indicators.
- **✍️ Dynamic Typing Indicators**: See in real-time when conversation partners are typing.
- **👁️ Message Read Receipts**: Real-time read status updates with double check-mark indicators.
- **🔔 Unread Message Badges**: Dynamic badge counters for pending messages that auto-clear on read.
- **🖼️ Image & Media Sharing**: Upload and preview photos directly within conversation threads.
- **😀 Interactive Emoji Picker**: Integrated dark-themed emoji picker for expressive conversations.
- **🔍 Instant User Search**: Find registered users across the platform by name or email with one-click chat initiation.
- **🛡️ Secure Authentication**: JWT (JSON Web Tokens) with encrypted password hashing using `bcryptjs`.
- **👤 Profile Management & Avatar Upload**: Dedicated profile management with instant image uploads to Cloudinary.
- **🎨 Glassmorphism & Micro-animations**: Premium dark mode design with animated glowing background orbs, smooth transitions, and custom scrollbars.
- **📱 Responsive Layout**: Fully adaptive layout for desktops, tablets, and mobile screens.

---

## 🏗️ Architecture

```mermaid
graph TD
    Client["React.js Frontend (Redux Toolkit + Axios + Socket.io-client)"]
    Server["Node.js / Express Backend"]
    Socket["Socket.IO Real-Time Engine"]
    DB[("MongoDB Database")]
    Cloudinary[("Cloudinary Media Storage")]

    Client <-->|REST API Requests / JWT| Server
    Client <-->|WebSocket Events (Messages, Typing, Presence)| Socket
    Server -->|CRUD Operations| DB
    Server -->|Image Uploads| Cloudinary
    Socket <-->|Sync State| Server
```

---

## 🛠 Tech Stack

### Frontend
- **React.js 18** — Component-driven declarative UI
- **Redux Toolkit** — Centralized global state management (User, Chat, Loader)
- **Vanilla CSS (Custom Design System)** — Ultra-modern glassmorphic tokens, CSS variables, and keyframe animations
- **Socket.io-client** — WebSocket client for instant messaging and presence
- **Axios** — HTTP client with automatic JWT token interceptors
- **Emoji-Picker-React** — Embedded emoji selector
- **React Hot Toast** — Elegant notification toasts
- **Moment.js** — Human-readable timestamp formatting
- **FontAwesome 6** — Modern icon set

### Backend
- **Node.js & Express.js** — Fast, robust backend REST API server
- **Socket.IO** — Real-time event-driven engine
- **MongoDB & Mongoose** — Scalable NoSQL database with schema modeling
- **JSON Web Tokens (JWT)** — Stateless user session authorization
- **Bcrypt.js** — Salted password hashing
- **Cloudinary SDK** — Cloud storage for user profile pictures and message attachments

---

## 📁 Project Structure

```
chat-app/
├── client/                      # React Frontend Application
│   ├── public/
│   │   ├── index.html           # HTML template with Google Fonts & FontAwesome
│   │   └── favicon.ico
│   ├── src/
│   │   ├── apiCalls/            # Axios API wrappers (auth, Users, Chat, Message)
│   │   ├── components/          # Reusable UI components (ProtectedRoute, Loader)
│   │   ├── pages/               # Application Pages
│   │   │   ├── Home.jsx         # Main chat dashboard
│   │   │   ├── Login.jsx        # User login portal
│   │   │   ├── Signup.jsx       # Registration portal
│   │   │   ├── Profile.jsx      # Profile & avatar management
│   │   │   └── homecomponents/  # Dashboard sub-components
│   │   │       ├── Header.jsx   # Top navigation header
│   │   │       ├── Sidebar.jsx  # Left chat sidebar
│   │   │       ├── Search.jsx   # User search bar
│   │   │       ├── UserLIst.jsx # Conversations & user directory
│   │   │       └── Chat.jsx     # Message feed & input controller
│   │   ├── redux/               # Redux slices & store configuration
│   │   ├── App.js               # Application routes & toast provider
│   │   ├── index.js             # React DOM entrypoint
│   │   └── index.css            # Glassmorphism design system & styles
│   └── package.json
│
├── server/                      # Node.js / Express Backend Application
│   ├── config/                  # Database & Cloudinary configurations
│   │   ├── dbConfig.js          # MongoDB Mongoose connection
│   │   └── cloudinary.js        # Cloudinary integration
│   ├── controllers/             # Route controllers
│   │   ├── authController.js    # Login, signup & profile auth
│   │   ├── userController.js    # User search & profile updates
│   │   ├── chatController.js    # Chat creation & unread counters
│   │   └── messageController.js # Message creation & history retrieval
│   ├── middlewares/             # Custom Express middlewares
│   │   └── authMiddleware.js    # JWT verification middleware
│   ├── models/                  # Mongoose data schemas
│   │   ├── user.js              # User schema
│   │   ├── chat.js              # Chat room schema
│   │   └── message.js           # Message schema
│   ├── routes/                  # Express API routers
│   ├── app.js                   # Server initialization & Socket.IO handlers
│   └── package.json
│
└── README.md
```

---

## 📦 Installation & Setup

### Prerequisites
- **Node.js**: v16.x or higher installed
- **MongoDB**: Local MongoDB instance or [MongoDB Atlas URI](https://www.mongodb.com/atlas)
- **Cloudinary Account**: (Optional, for avatar and photo uploads)

---

### 1️⃣ Clone the Repository
```bash
git clone https://github.com/haxzh/chat-app.git
cd chat-app
```

---

### 2️⃣ Backend Configuration & Startup

1. Navigate to the `server` directory and install dependencies:
   ```bash
   cd server
   npm install
   ```

2. Create a `.env` file in the `server` directory with your environment variables:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/chat-app
   JWT_SECRET=your_jwt_secret_key_here
   CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
   CLOUDINARY_API_KEY=your_cloudinary_api_key
   CLOUDINARY_API_SECRET=your_cloudinary_api_secret
   ```

3. Start the backend server:
   ```bash
   # Development mode with auto-reload (nodemon)
   npm run dev

   # Production mode
   npm start
   ```
   *The server will run on `http://localhost:5000`.*

---

### 3️⃣ Frontend Configuration & Startup

1. Open a new terminal window, navigate to the `client` directory, and install dependencies:
   ```bash
   cd client
   npm install
   ```

2. Create a `.env` file in the `client` directory:
   ```env
   REACT_APP_API_URL=http://localhost:5000/
   REACT_APP_SOCKET_URL=http://localhost:5000/
   DISABLE_ESLINT_PLUGIN=true
   ```

3. Launch the development server:
   ```bash
   npm start
   ```
   *The client will open in your browser at `http://localhost:3000`.*

---

## 🔌 API Endpoints

### 🔐 Authentication (`/api/auth`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| `POST` | `/api/auth/signup` | Register a new user | No |
| `POST` | `/api/auth/login` | Authenticate user & return JWT token | No |
| `GET` | `/api/auth/get-logged-user` | Retrieve authenticated user profile | **Yes** (Bearer Token) |

### 👥 Users (`/api/user`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| `GET` | `/api/user/get-all-users` | Fetch all registered users | **Yes** |
| `POST` | `/api/user/upload-profile-pic` | Upload & update profile image | **Yes** |

### 💬 Chats (`/api/chat`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| `POST` | `/api/chat/create-new-chat` | Create a new conversation or return existing | **Yes** |
| `GET` | `/api/chat/get-all-chats` | Fetch all active chats for logged-in user | **Yes** |
| `POST` | `/api/chat/clear-unread-message` | Reset unread message count for a chat | **Yes** |

### ✉️ Messages (`/api/message`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| `POST` | `/api/message/new-message` | Send a new message (text/image) | **Yes** |
| `GET` | `/api/message/get-all-messages/:chatId` | Fetch all messages for a specific chat | **Yes** |

---

## ⚡ Socket.IO Events

| Event Name | Direction | Payload | Description |
| :--- | :--- | :--- | :--- |
| `join-room` | Client ➔ Server | `userId` | Joins a personal room for targeted event delivery |
| `user-login` | Client ➔ Server | `userId` | Marks user as online and broadcasts updated list |
| `user-offline` / `disconnect` | Client ➔ Server | `userId` | Marks user as offline and updates presence |
| `online-users` | Server ➔ Client | `[userId]` | Emits array of all currently connected online users |
| `send-message` | Client ➔ Server | `MessageObject` | Emits message to recipient room & increments counter |
| `receive-message` | Server ➔ Client | `MessageObject` | Receives incoming real-time message |
| `user-typing` | Client ➔ Server | `{ chatId, members, sender }` | Broadcasts live typing indicator |
| `started-typing` | Server ➔ Client | `{ chatId, sender }` | Displays typing status to conversation partner |
| `clear-unread-messages` | Client ➔ Server | `{ chatId, members }` | Clears unread message count and updates read receipts |
| `message-count-cleared`| Server ➔ Client | `{ chatId }` | Notifies sender that messages have been read |

---

## 🎨 Design System Highlights

- **CSS Variables & Tokens**: Centralized primary hues, gradients (`--primary-gradient`, `--accent-gradient`), and elevation levels.
- **Glassmorphic Cards**: Multi-layer backdrop filters with subtle luminous borders and elevation drop-shadows.
- **Pulsing Status Dots**: Real-time visual feedback for presence and notifications.
- **Interactive Micro-interactions**: Smooth hover scale transitions, glowing button active states, and custom animated scrollbars.

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! Feel free to check the [issues page](https://github.com/haxzh/chat-app/issues).

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.
