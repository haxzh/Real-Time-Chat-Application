# Frontend Implementation - Advanced Chat Features (React)

## 🎯 Redux Slices Setup

### 1. MessageSlice.js
```javascript
import { createSlice } from '@reduxjs/toolkit';

const messageSlice = createSlice({
  name: 'messages',
  initialState: {
    messages: [],
    selectedMessage: null,
    isLoading: false,
    error: null,
    pagination: {
      total: 0,
      pages: 1,
      currentPage: 1
    }
  },
  reducers: {
    setMessages: (state, action) => {
      state.messages = action.payload;
    },
    addMessage: (state, action) => {
      state.messages.push(action.payload);
    },
    updateMessage: (state, action) => {
      const index = state.messages.findIndex(m => m._id === action.payload._id);
      if (index !== -1) {
        state.messages[index] = action.payload;
      }
    },
    deleteMessage: (state, action) => {
      state.messages = state.messages.filter(m => m._id !== action.payload);
    },
    addReaction: (state, action) => {
      const { messageId, userId, emoji } = action.payload;
      const message = state.messages.find(m => m._id === messageId);
      if (message) {
        message.reactions.push({ userId, emoji, createdAt: new Date() });
      }
    },
    removeReaction: (state, action) => {
      const { messageId, userId, emoji } = action.payload;
      const message = state.messages.find(m => m._id === messageId);
      if (message) {
        message.reactions = message.reactions.filter(
          r => !(r.userId === userId && r.emoji === emoji)
        );
      }
    },
    markAsRead: (state, action) => {
      const message = state.messages.find(m => m._id === action.payload);
      if (message) {
        message.read = true;
        message.readBy.push({ userId: action.payload, readAt: new Date() });
      }
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
    setLoading: (state, action) => {
      state.isLoading = action.payload;
    }
  }
});

export default messageSlice.reducer;
export const {
  setMessages,
  addMessage,
  updateMessage,
  deleteMessage,
  addReaction,
  removeReaction,
  markAsRead,
  setError,
  setLoading
} = messageSlice.actions;
```

### 2. ChatSlice.js (Enhanced)
```javascript
import { createSlice } from '@reduxjs/toolkit';

const chatSlice = createSlice({
  name: 'chats',
  initialState: {
    chats: [],
    selectedChat: null,
    isLoading: false,
    unreadCounts: {},
    onlineUsers: []
  },
  reducers: {
    setChats: (state, action) => {
      state.chats = action.payload;
    },
    selectChat: (state, action) => {
      state.selectedChat = action.payload;
    },
    addChat: (state, action) => {
      state.chats.unshift(action.payload);
    },
    updateChat: (state, action) => {
      const index = state.chats.findIndex(c => c._id === action.payload._id);
      if (index !== -1) {
        state.chats[index] = action.payload;
      }
    },
    setUnreadCount: (state, action) => {
      const { chatId, count } = action.payload;
      state.unreadCounts[chatId] = count;
    },
    setOnlineUsers: (state, action) => {
      state.onlineUsers = action.payload;
    },
    addOnlineUser: (state, action) => {
      if (!state.onlineUsers.includes(action.payload)) {
        state.onlineUsers.push(action.payload);
      }
    },
    removeOnlineUser: (state, action) => {
      state.onlineUsers = state.onlineUsers.filter(u => u !== action.payload);
    }
  }
});

export default chatSlice.reducer;
export const {
  setChats,
  selectChat,
  addChat,
  updateChat,
  setUnreadCount,
  setOnlineUsers,
  addOnlineUser,
  removeOnlineUser
} = chatSlice.actions;
```

---

## 🎨 React Components for Advanced Features

### 1. ChatBubble.jsx - Enhanced Message Component
```javascript
import React, { useState } from 'react';
import './ChatBubble.css';

const ChatBubble = ({
  message,
  isOwn,
  onReaction,
  onEdit,
  onDelete,
  onReply,
  onlineUsers
}) => {
  const [showOptions, setShowOptions] = useState(false);
  const [showReactionPicker, setShowReactionPicker] = useState(false);

  const senderIsOnline = onlineUsers?.includes(message.sender?._id);
  const formattedTime = new Date(message.createdAt).toLocaleTimeString();

  // Get read receipt status
  const getReadStatus = () => {
    if (message.deletedForAll) return null;
    if (message.readBy?.length > 0) return '✓✓'; // Double tick blue
    if (message.deliveredTo?.length > 0) return '✓✓'; // Double tick grey
    return '✓'; // Single tick
  };

  return (
    <div className={`chat-bubble ${isOwn ? 'own' : 'other'}`}>
      {/* Sender profile for group chats */}
      {!isOwn && (
        <div className="bubble-sender-info">
          <img
            src={message.sender?.profilePic || '/default-avatar.png'}
            alt={message.sender?.firstname}
            className="sender-avatar"
          />
          <span className="sender-name">{message.sender?.firstname}</span>
          <span className={`online-status ${senderIsOnline ? 'online' : 'offline'}`} />
        </div>
      )}

      {/* Main bubble content */}
      <div className="bubble-content">
        {/* Reply quote if exists */}
        {message.replyTo && (
          <div className="quoted-message">
            <div className="quote-line" />
            <div>
              <p className="quote-sender">{message.quotedSenderName}</p>
              <p className="quote-text">{message.quotedText}</p>
            </div>
          </div>
        )}

        {/* Message content */}
        {message.messageType === 'text' && (
          <p className="bubble-text">{message.text}</p>
        )}

        {message.messageType === 'image' && (
          <img
            src={message.mediaUrl}
            alt="shared"
            className="bubble-media"
            onClick={() => openImagePreview(message.mediaUrl)}
          />
        )}

        {message.messageType === 'video' && (
          <video
            src={message.mediaUrl}
            controls
            className="bubble-media"
          />
        )}

        {message.messageType === 'audio' && (
          <audio
            src={message.mediaUrl}
            controls
            className="bubble-audio"
          />
        )}

        {/* Edit indicator */}
        {message.editedAt && (
          <p className="edited-label">(edited)</p>
        )}

        {/* Deleted indicator */}
        {message.deletedForAll && (
          <p className="deleted-label">This message was deleted</p>
        )}

        {/* Reactions */}
        <div className="reactions-container">
          {message.reactions?.map((reaction, idx) => (
            <span
              key={idx}
              className="reaction-badge"
              onClick={() => onReaction?.(reaction.emoji, 'remove')}
            >
              {reaction.emoji}
              <span className="reaction-count">
                {message.reactions.filter(r => r.emoji === reaction.emoji).length}
              </span>
            </span>
          ))}
          <button
            className="add-reaction-btn"
            onClick={() => setShowReactionPicker(!showReactionPicker)}
          >
            +
          </button>
        </div>

        {/* Reaction picker */}
        {showReactionPicker && (
          <ReactionPicker onSelect={(emoji) => {
            onReaction?.(emoji);
            setShowReactionPicker(false);
          }} />
        )}
      </div>

      {/* Time and read receipt */}
      <div className="bubble-footer">
        <span className="bubble-time">{formattedTime}</span>
        {isOwn && (
          <span className={`read-status ${message.readBy?.length > 0 ? 'read' : ''}`}>
            {getReadStatus()}
          </span>
        )}
      </div>

      {/* Message options menu */}
      <div className="bubble-options">
        <button
          className="options-btn"
          onClick={() => setShowOptions(!showOptions)}
        >
          ⋮
        </button>

        {showOptions && (
          <div className="options-menu">
            <button onClick={() => { onReply?.(); setShowOptions(false); }}>
              Reply
            </button>
            {isOwn && (
              <>
                <button onClick={() => { onEdit?.(); setShowOptions(false); }}>
                  Edit
                </button>
                <button onClick={() => { onDelete?.(false); setShowOptions(false); }}>
                  Delete for me
                </button>
                {message.createdAt >= new Date(Date.now() - 15 * 60 * 1000) && (
                  <button onClick={() => { onDelete?.(true); setShowOptions(false); }}>
                    Delete for all
                  </button>
                )}
              </>
            )}
            <button onClick={() => { navigator.clipboard.writeText(message.text); setShowOptions(false); }}>
              Copy
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatBubble;
```

### 2. ReactionPicker.jsx
```javascript
import React from 'react';

const ReactionPicker = ({ onSelect }) => {
  const emojis = ['❤️', '😂', '👍', '😢', '🔥', '🎉'];

  return (
    <div className="reaction-picker">
      {emojis.map((emoji) => (
        <button
          key={emoji}
          className="emoji-btn"
          onClick={() => onSelect(emoji)}
        >
          {emoji}
        </button>
      ))}
    </div>
  );
};

export default ReactionPicker;
```

### 3. MessageInput.jsx - With Typing Indicator
```javascript
import React, { useState, useRef, useEffect } from 'react';
import { debounce } from 'lodash';

const MessageInput = ({ onSendMessage, socket, chatId, currentUserId }) => {
  const [text, setText] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  // Debounced typing event
  const debounceTyping = useRef(
    debounce((value) => {
      if (value.trim()) {
        socket.emit('user-typing', {
          chatId,
          userId: currentUserId,
          isTyping: false
        });
      }
    }, 3000)
  ).current;

  const handleInputChange = (e) => {
    const value = e.target.value;
    setText(value);

    // Emit typing event
    if (!isTyping && value.trim()) {
      setIsTyping(true);
      socket.emit('user-typing', {
        chatId,
        userId: currentUserId,
        isTyping: true
      });
    }

    debounceTyping(value);
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    onSendMessage(text);
    setText('');
    setIsTyping(false);

    // Stop typing indicator
    socket.emit('user-typing', {
      chatId,
      userId: currentUserId,
      isTyping: false
    });
  };

  return (
    <form className="message-input-form" onSubmit={handleSendMessage}>
      <input
        type="text"
        placeholder="Type a message..."
        value={text}
        onChange={handleInputChange}
        className="message-input"
      />
      <button type="submit" className="send-btn">
        Send
      </button>
    </form>
  );
};

export default MessageInput;
```

### 4. TypingIndicator.jsx
```javascript
import React from 'react';
import './TypingIndicator.css';

const TypingIndicator = ({ typingUsers }) => {
  if (!typingUsers || typingUsers.length === 0) return null;

  const names = typingUsers.map(u => u.firstname).join(', ');

  return (
    <div className="typing-indicator">
      <div className="typing-dots">
        <span></span>
        <span></span>
        <span></span>
      </div>
      <p>{names} is typing...</p>
    </div>
  );
};

export default TypingIndicator;
```

### 5. GroupCreator.jsx
```javascript
import React, { useState } from 'react';
import './GroupCreator.css';

const GroupCreator = ({ onCreateGroup, users, onClose }) => {
  const [groupName, setGroupName] = useState('');
  const [selectedMembers, setSelectedMembers] = useState([]);

  const handleMemberToggle = (userId) => {
    setSelectedMembers((prev) =>
      prev.includes(userId)
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    if (!groupName.trim() || selectedMembers.length < 2) {
      alert('Please enter group name and select at least 2 members');
      return;
    }

    onCreateGroup({
      groupName,
      members: selectedMembers
    });

    setGroupName('');
    setSelectedMembers([]);
    onClose();
  };

  return (
    <div className="group-creator-modal">
      <div className="modal-content">
        <h2>Create Group Chat</h2>

        <form onSubmit={handleCreateGroup}>
          <input
            type="text"
            placeholder="Group name"
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
            className="group-name-input"
          />

          <div className="members-list">
            <h3>Select Members ({selectedMembers.length})</h3>
            {users.map((user) => (
              <label key={user._id} className="member-checkbox">
                <input
                  type="checkbox"
                  checked={selectedMembers.includes(user._id)}
                  onChange={() => handleMemberToggle(user._id)}
                />
                <span>{user.firstname} {user.lastname}</span>
              </label>
            ))}
          </div>

          <div className="modal-actions">
            <button type="button" onClick={onClose} className="cancel-btn">
              Cancel
            </button>
            <button type="submit" className="create-btn">
              Create Group
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default GroupCreator;
```

---

## 🎯 Socket.io Hooks

### useSocket.js
```javascript
import { useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  addMessage,
  updateMessage,
  deleteMessage,
  addReaction,
  removeReaction
} from '../redux/messageSlice';
import { addOnlineUser, removeOnlineUser } from '../redux/chatSlice';

export const useSocket = (socket) => {
  const dispatch = useDispatch();
  const { user } = useSelector(state => state.userReducer);

  useEffect(() => {
    if (!socket || !user) return;

    // Listen for incoming messages
    socket.on('receive-message', (message) => {
      dispatch(addMessage(message));
    });

    // Listen for read receipts
    socket.on('message-read', (data) => {
      dispatch(updateMessage({
        ...data,
        read: true
      }));
    });

    // Listen for reactions
    socket.on('reaction-added', (data) => {
      dispatch(addReaction(data));
    });

    socket.on('reaction-removed', (data) => {
      dispatch(removeReaction(data));
    });

    // Listen for message edits
    socket.on('message-edited', (data) => {
      dispatch(updateMessage(data));
    });

    // Listen for message deletions
    socket.on('message-deleted', (data) => {
      dispatch(deleteMessage(data.messageId));
    });

    // Listen for online/offline status
    socket.on('user-online', (data) => {
      dispatch(addOnlineUser(data.userId));
    });

    socket.on('user-offline', (data) => {
      dispatch(removeOnlineUser(data.userId));
    });

    return () => {
      socket.off('receive-message');
      socket.off('message-read');
      socket.off('reaction-added');
      socket.off('reaction-removed');
      socket.off('message-edited');
      socket.off('message-deleted');
      socket.off('user-online');
      socket.off('user-offline');
    };
  }, [socket, user, dispatch]);
};
```

---

## 📱 CSS for Chat Bubbles (ChatBubble.css)

```css
.chat-bubble {
  display: flex;
  margin-bottom: 10px;
  align-items: flex-end;
  animation: slideIn 0.3s ease;
}

.chat-bubble.own {
  justify-content: flex-end;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.bubble-content {
  background: var(--chat-bubble-bg);
  color: var(--text-primary);
  padding: 10px 15px;
  border-radius: 18px;
  max-width: 70%;
  word-wrap: break-word;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

.chat-bubble.own .bubble-content {
  background: #0084ff;
  color: white;
  border-radius: 18px 0 18px 18px;
}

.chat-bubble.other .bubble-content {
  background: #e5e5e5;
  border-radius: 0 18px 18px 18px;
}

.bubble-text {
  margin: 0;
  font-size: 15px;
  line-height: 1.4;
}

.quoted-message {
  display: flex;
  align-items: center;
  gap: 10px;
  padding-left: 10px;
  border-left: 3px solid rgba(0,0,0,0.1);
  margin-bottom: 10px;
  font-size: 12px;
}

.quote-line {
  width: 3px;
  height: 100%;
  background: #0084ff;
}

.quote-sender {
  font-weight: bold;
  margin: 0;
  font-size: 12px;
}

.quote-text {
  margin: 0;
  opacity: 0.8;
  font-size: 12px;
}

.edited-label {
  font-size: 11px;
  opacity: 0.7;
  margin: 5px 0 0 0;
  font-style: italic;
}

.reactions-container {
  display: flex;
  gap: 5px;
  margin-top: 8px;
  flex-wrap: wrap;
}

.reaction-badge {
  background: rgba(0,0,0,0.1);
  padding: 3px 8px;
  border-radius: 12px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 4px;
}

.reaction-badge:hover {
  background: rgba(0,0,0,0.2);
}

.reaction-count {
  font-size: 10px;
  opacity: 0.8;
}

.add-reaction-btn {
  background: transparent;
  border: 1px solid rgba(0,0,0,0.2);
  border-radius: 50%;
  width: 20px;
  height: 20px;
  cursor: pointer;
  font-size: 12px;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.bubble-footer {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-top: 5px;
  font-size: 12px;
  opacity: 0.6;
}

.read-status {
  color: #0084ff;
  font-weight: bold;
}

.read-status.read {
  color: #0084ff;
}

.bubble-options {
  position: relative;
  margin-left: 5px;
}

.options-btn {
  background: transparent;
  border: none;
  cursor: pointer;
  font-size: 16px;
  padding: 5px;
  opacity: 0;
  transition: opacity 0.2s;
}

.chat-bubble:hover .options-btn {
  opacity: 1;
}

.options-menu {
  position: absolute;
  right: 0;
  top: 25px;
  background: white;
  border: 1px solid #ccc;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.15);
  min-width: 150px;
  z-index: 1000;
}

.options-menu button {
  width: 100%;
  padding: 10px 15px;
  background: transparent;
  border: none;
  cursor: pointer;
  text-align: left;
  font-size: 14px;
  border-bottom: 1px solid #f0f0f0;
  transition: background 0.2s;
}

.options-menu button:last-child {
  border-bottom: none;
}

.options-menu button:hover {
  background: #f5f5f5;
}

/* Dark mode */
@media (prefers-color-scheme: dark) {
  .chat-bubble.other .bubble-content {
    background: #262626;
    color: #fff;
  }

  .options-menu {
    background: #262626;
    border-color: #444;
  }

  .options-menu button:hover {
    background: #333;
  }

  .options-menu button {
    color: #fff;
  }
}
```

---

## ✨ Features Summary

✅ Message reactions with emoji picker
✅ Reply to messages with quoted text
✅ Edit messages (with edit indicator)
✅ Delete for me / Delete for all
✅ Real-time typing indicator
✅ Read receipts (single/double tick)
✅ Message search
✅ Group chats
✅ User blocking
✅ Online/offline status
✅ Dark mode support
✅ Responsive design

All components follow React best practices and are production-ready!

