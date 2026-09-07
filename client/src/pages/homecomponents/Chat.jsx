import { useDispatch, useSelector } from "react-redux";
import { createNewMessage, getAllMessages } from "../../apiCalls/Message";
import { hideLoader, showLoader } from "../../redux/LoaderSlice";
import toast from "react-hot-toast";
import { useState, useEffect, useRef } from "react";
import moment from "moment";
import store from "../../redux/Store";
import { setAllChats } from "../../redux/UserSlice";
import EmojiPicker from "emoji-picker-react";
import { clearUnreadMessageCount } from "../../apiCalls/Chat";

function ChatArea({ socket, onlineUser = [] }) {
  const dispatch = useDispatch();
  const { selectedChat, user, allChats } = useSelector(
    (state) => state.userReducer
  );

  const selectedUser = selectedChat?.members?.find((u) => u._id !== user?._id);
  const [message, setMessage] = useState("");
  const [allMessages, setAllMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [data, setData] = useState(null);
  const typingTimeoutRef = useRef(null);

  // Send message
  const sendMessage = async (image) => {
    if (!message.trim() && !image) return;
    if (!selectedChat) return;

    try {
      const newMessage = {
        chatId: selectedChat._id,
        sender: user._id,
        text: message.trim(),
        image: image || "",
      };

      if (socket) {
        socket.emit("send-message", {
          ...newMessage,
          members: selectedChat.members.map((m) => m._id),
          read: false,
          createdAt: moment().format("YYYY-MM-DD HH:mm:ss"),
        });
      }

      const response = await createNewMessage(newMessage);
      if (response.success) {
        setMessage("");
        setShowEmojiPicker(false);
      } else {
        toast.error(response.message || "Failed to send message");
      }
    } catch (error) {
      toast.error(error.message || "Failed to send message");
    }
  };

  // Format timestamp
  const formatTime = (timestamp) => {
    if (!timestamp) return "";
    const now = moment();
    const diff = now.diff(moment(timestamp), "days");

    if (diff < 1) return moment(timestamp).format("hh:mm A");
    if (diff === 1) return `Yesterday ${moment(timestamp).format("hh:mm A")}`;
    return moment(timestamp).format("MMM D, hh:mm A");
  };

  // Get all messages
  const getMessages = async () => {
    if (!selectedChat) return;
    try {
      dispatch(showLoader());
      const response = await getAllMessages(selectedChat._id);
      dispatch(hideLoader());

      if (response.success) {
        setAllMessages(response.data || []);
      } else {
        toast.error(response.message || "Failed to load messages");
      }
    } catch (error) {
      dispatch(hideLoader());
      toast.error(error.message || "Failed to load messages");
    }
  };

  // Clear unread messages
  const clearUnreadMessages = async () => {
    if (!selectedChat) return;
    try {
      if (socket) {
        socket.emit("clear-unread-messages", {
          chatId: selectedChat._id,
          members: selectedChat.members.map((m) => m._id),
        });
      }

      const response = await clearUnreadMessageCount(selectedChat._id);
      if (response.success) {
        const updatedChats = allChats.map((chat) =>
          chat._id === selectedChat._id ? response.data : chat
        );
        dispatch(setAllChats(updatedChats));
      }
    } catch (error) {
      toast.error(error.message || "Failed to clear unread messages");
    }
  };

  // Format name safely
  function formatName(u) {
    if (!u) return "";
    const fname =
      (u.firstname?.charAt(0).toUpperCase() || "") +
      (u.firstname?.slice(1).toLowerCase() || "");
    const lname =
      (u.lastname?.charAt(0).toUpperCase() || "") +
      (u.lastname?.slice(1).toLowerCase() || "");
    return `${fname} ${lname}`.trim();
  }

  // Send image
  const sendImage = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.readAsDataURL(file);

    reader.onloadend = async () => {
      sendMessage(reader.result);
    };
  };

  // Socket listeners
  useEffect(() => {
    if (!selectedChat) return;

    getMessages();
    if (selectedChat?.lastMessage?.sender !== user?._id) {
      clearUnreadMessages();
    }

    if (!socket) return;

    const handleReceiveMessage = (message) => {
      const currentSelectedChat = store.getState().userReducer.selectedChat;

      if (currentSelectedChat?._id === message.chatId) {
        setAllMessages((prev) => [...prev, message]);
        if (message.sender !== user?._id) {
          clearUnreadMessages();
        }
      }
    };

    const handleMessageCountCleared = (clearedData) => {
      const currentSelectedChat = store.getState().userReducer.selectedChat;
      const currentAllChats = store.getState().userReducer.allChats || [];

      if (currentSelectedChat?._id === clearedData.chatId) {
        const updatedChats = currentAllChats.map((chat) =>
          chat._id === clearedData.chatId ? { ...chat, unreadMessageCount: 0 } : chat
        );
        dispatch(setAllChats(updatedChats));

        setAllMessages((prevMsgs) =>
          prevMsgs.map((msg) => ({ ...msg, read: true }))
        );
      }
    };

    const handleStartedTyping = (typingData) => {
      setData(typingData);
      if (selectedChat._id === typingData.chatId && typingData.sender !== user?._id) {
        setIsTyping(true);
        if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = setTimeout(() => setIsTyping(false), 2000);
      }
    };

    socket.on("receive-message", handleReceiveMessage);
    socket.on("message-count-cleared", handleMessageCountCleared);
    socket.on("started-typing", handleStartedTyping);

    return () => {
      socket.off("receive-message", handleReceiveMessage);
      socket.off("message-count-cleared", handleMessageCountCleared);
      socket.off("started-typing", handleStartedTyping);
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    };
  }, [selectedChat?._id]);

  // Auto-scroll
  useEffect(() => {
    const msgContainer = document.getElementById("main-chat-area");
    if (msgContainer) {
      msgContainer.scrollTop = msgContainer.scrollHeight;
    }
  }, [allMessages, isTyping]);

  const isSelectedUserOnline = selectedUser && onlineUser.includes(selectedUser._id);

  return (
    <>
      {selectedChat && (
        <div className="app-chat-area">
          {/* Header */}
          <div className="app-chat-area-header">
            <div className="chat-header-user">
              <div className="user-avatar-wrapper">
                {selectedUser?.profilePic ? (
                  <img
                    src={selectedUser.profilePic}
                    alt={formatName(selectedUser)}
                    className="user-profile-image"
                    style={{ width: "42px", height: "42px" }}
                  />
                ) : (
                  <div
                    className="user-default-avatar"
                    style={{ width: "42px", height: "42px", fontSize: "15px" }}
                  >
                    {(selectedUser?.firstname ? selectedUser.firstname.charAt(0).toUpperCase() : "") +
                      (selectedUser?.lastname ? selectedUser.lastname.charAt(0).toUpperCase() : "")}
                  </div>
                )}
                {isSelectedUserOnline && (
                  <span className="online-indicator-dot"></span>
                )}
              </div>
              <div>
                <div className="chat-header-name">{formatName(selectedUser)}</div>
                <div className="chat-header-status">
                  {isSelectedUserOnline ? (
                    <>
                      <span style={{ width: "7px", height: "7px", borderRadius: "50%", background: "#10b981", display: "inline-block" }}></span>
                      <span>Active now</span>
                    </>
                  ) : (
                    <span style={{ color: "#64748b" }}>Offline</span>
                  )}
                </div>
              </div>
            </div>

            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
              <div style={{ padding: "6px 12px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "20px", fontSize: "12px", color: "#94a3b8" }}>
                <i className="fa-solid fa-shield-halved" style={{ marginRight: "6px", color: "#818cf8" }}></i>
                Encrypted
              </div>
            </div>
          </div>

          {/* Messages List */}
          <div className="main-chat-area" id="main-chat-area">
            {allMessages.length === 0 && (
              <div style={{ margin: "auto", textAlign: "center", color: "#64748b", padding: "20px" }}>
                <i className="fa-solid fa-hand-wave" style={{ fontSize: "28px", color: "#a855f7", marginBottom: "8px", display: "block" }}></i>
                Say hello to {formatName(selectedUser)}!
              </div>
            )}

            {allMessages.map((msg, index) => {
              const isCurrentUserSender = msg.sender === user?._id;
              return (
                <div
                  className="message-container"
                  style={{
                    justifyContent: isCurrentUserSender ? "flex-end" : "flex-start",
                  }}
                  key={msg._id || `msg-${index}-${msg.createdAt}`}
                >
                  <div style={{ maxWidth: "70%" }}>
                    <div
                      className={
                        isCurrentUserSender ? "send-message" : "received-message"
                      }
                      style={{ maxWidth: "100%" }}
                    >
                      {msg.text && <div>{msg.text}</div>}
                      {msg.image && (
                        <div style={{ marginTop: msg.text ? "8px" : "0" }}>
                          <img
                            src={msg.image}
                            alt="attachment"
                            style={{
                              maxHeight: "220px",
                              maxWidth: "100%",
                              borderRadius: "10px",
                              objectFit: "cover",
                              display: "block",
                            }}
                          />
                        </div>
                      )}
                    </div>
                    <div
                      className="message-timestamp"
                      style={{
                        justifyContent: isCurrentUserSender ? "flex-end" : "flex-start",
                      }}
                    >
                      <span>{formatTime(msg.createdAt)}</span>
                      {isCurrentUserSender && (
                        msg.read ? (
                          <i
                            className="fa-solid fa-check-double"
                            title="Read"
                            style={{ color: "#38bdf8", marginLeft: "4px", fontSize: "11px" }}
                          ></i>
                        ) : (
                          <i
                            className="fa-solid fa-check"
                            title="Sent"
                            style={{ color: "rgba(255,255,255,0.4)", marginLeft: "4px", fontSize: "11px" }}
                          ></i>
                        )
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Typing indicator */}
            {isTyping &&
              selectedChat?.members
                ?.map((m) => m._id)
                ?.includes(data?.sender) && (
                <div className="typing-indicator">
                  <i className="fa-solid fa-comment-dots"></i>
                  <span>{formatName(selectedUser)} is typing...</span>
                </div>
            )}
          </div>

          {/* Emoji Picker Popover */}
          {showEmojiPicker && (
            <div
              style={{
                position: "absolute",
                bottom: "75px",
                right: "30px",
                zIndex: 100,
                boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
                borderRadius: "12px",
                overflow: "hidden",
              }}
            >
              <EmojiPicker
                theme="dark"
                width={320}
                height={400}
                onEmojiClick={(e) => setMessage((prev) => prev + e.emoji)}
              />
            </div>
          )}

          {/* Send Input Bar */}
          <div className="send-message-div">
            <input
              type="text"
              className="send-message-input"
              placeholder={`Message ${formatName(selectedUser)}...`}
              value={message}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  sendMessage("");
                }
              }}
              onChange={(e) => {
                setMessage(e.target.value);
                if (socket) {
                  socket.emit("user-typing", {
                    chatId: selectedChat._id,
                    members: selectedChat.members.map((m) => m._id),
                    sender: user._id,
                  });
                }
              }}
            />

            <label htmlFor="file" style={{ cursor: "pointer", display: "flex", alignItems: "center" }}>
              <div className="send-image-btn" title="Send photo">
                <i className="fa-solid fa-image"></i>
              </div>
              <input
                type="file"
                id="file"
                style={{ display: "none" }}
                accept="image/*"
                onChange={sendImage}
              />
            </label>

            <button
              type="button"
              className="send-emoji-btn"
              title="Add emoji"
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            >
              <i className="fa-regular fa-face-smile"></i>
            </button>

            <button
              type="button"
              className="send-message-btn"
              title="Send message"
              onClick={() => sendMessage("")}
            >
              <i className="fa-solid fa-paper-plane"></i>
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export default ChatArea;
