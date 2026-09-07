import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import { createNewChat } from "../../apiCalls/Chat";
import { hideLoader, showLoader } from "../../redux/LoaderSlice";
import { setAllChats, setSelectedChat } from "../../redux/UserSlice";
import moment from "moment";
import { useEffect } from "react";
import store from "../../redux/Store";

function UsersList({ searchKey, socket, onlineUser = [] }) {
  const {
    allUsers = [],
    allChats = [],
    user: currentUser,
    selectedChat,
  } = useSelector((state) => state.userReducer);
  const dispatch = useDispatch();

  const startNewChat = async (searchedUserId) => {
    try {
      dispatch(showLoader());
      const response = await createNewChat([currentUser._id, searchedUserId]);
      dispatch(hideLoader());

      if (response.success) {
        toast.success(response.message);
        const newChat = response.data;
        const exists = allChats.some((c) => c._id === newChat._id);
        const updatedChat = exists ? allChats : [newChat, ...allChats];
        dispatch(setAllChats(updatedChat));
        dispatch(setSelectedChat(newChat));
      } else {
        toast.error(response.message || "Failed to start chat");
      }
    } catch (error) {
      toast.error(error.message || "Error creating chat");
      dispatch(hideLoader());
    }
  };

  const openChat = (selectedUserId) => {
    const chat = allChats.find(
      (chat) =>
        chat.members &&
        chat.members.some((m) => m._id === currentUser?._id) &&
        chat.members.some((m) => m._id === selectedUserId)
    );

    if (chat) {
      dispatch(setSelectedChat(chat));
    }
  };

  const isSelectedChat = (user) => {
    if (selectedChat && selectedChat.members) {
      return selectedChat.members.some((m) => m._id === user._id);
    }
    return false;
  };

  const getLastMessageTimeStamp = (userId) => {
    const chat = allChats.find(
      (chat) =>
        chat.members &&
        chat.members.some((m) => m._id === userId)
    );

    if (!chat || !chat.lastMessage || !chat.lastMessage.createdAt) {
      return "";
    }
    const msgDate = moment(chat.lastMessage.createdAt);
    const now = moment();
    if (now.diff(msgDate, 'days') < 1) {
      return msgDate.format("hh:mm A");
    }
    return msgDate.format("MMM D");
  };

  const getLastMessage = (userId) => {
    const chat = allChats.find(
      (chat) =>
        chat.members &&
        chat.members.some((m) => m._id === userId)
    );

    if (!chat || !chat.lastMessage) {
      return "";
    }
    const isSender = chat.lastMessage.sender === currentUser?._id;
    const msgPrefix = isSender ? "You: " : "";
    const text = typeof chat.lastMessage.text === "string" ? chat.lastMessage.text : "";
    if (chat.lastMessage.image && !text) {
      return isSender ? "You sent a photo" : "Sent a photo";
    }
    return (msgPrefix + text).substring(0, 26);
  };

  function formatName(user) {
    if (!user) return "";
    const fname =
      (user.firstname?.charAt(0).toUpperCase() || "") +
      (user.firstname?.slice(1).toLowerCase() || "");
    const lname =
      (user.lastname?.charAt(0).toUpperCase() || "") +
      (user.lastname?.slice(1).toLowerCase() || "");
    return `${fname} ${lname}`.trim();
  }

  useEffect(() => {
    if (!socket) return;

    const handleMessageCount = (message) => {
      const currentSelectedChat = store.getState().userReducer.selectedChat;
      let currentAllChats = store.getState().userReducer.allChats || [];

      if (currentSelectedChat?._id !== message.chatId) {
        currentAllChats = currentAllChats.map((chat) => {
          if (chat._id === message.chatId) {
            return {
              ...chat,
              unreadMessageCount: (chat.unreadMessageCount || 0) + 1,
              lastMessage: message,
            };
          }
          return chat;
        });
      } else {
        currentAllChats = currentAllChats.map((chat) => {
          if (chat._id === message.chatId) {
            return {
              ...chat,
              lastMessage: message,
            };
          }
          return chat;
        });
      }

      const targetChat = currentAllChats.find((chat) => chat._id === message.chatId);
      const otherChats = currentAllChats.filter((chat) => chat._id !== message.chatId);

      if (targetChat) {
        currentAllChats = [targetChat, ...otherChats];
      }

      dispatch(setAllChats(currentAllChats));
    };

    socket.on("set-message-count", handleMessageCount);

    return () => {
      socket.off("set-message-count", handleMessageCount);
    };
  }, [socket, dispatch]);

  const getUnreadMessageCount = (userId) => {
    const chat = allChats.find(
      (chat) =>
        chat.members &&
        chat.members.some((m) => m._id === userId)
    );

    if (
      chat &&
      chat.unreadMessageCount > 0 &&
      chat.lastMessage?.sender !== currentUser?._id
    ) {
      return (
        <div className="unread-message-counter">
          {chat.unreadMessageCount}
        </div>
      );
    }
    return null;
  };

  function getData() {
    if (!searchKey || searchKey.trim() === "") {
      const users = [];
      const userIds = new Set();
      allChats.forEach((chat) => {
        if (chat.members) {
          const user = chat.members.find((mem) => mem._id !== currentUser?._id);
          if (user && !userIds.has(user._id)) {
            users.push({ user, chatId: chat._id });
            userIds.add(user._id);
          }
        }
      });
      return users;
    } else {
      const term = searchKey.toLowerCase().trim();
      return (allUsers || [])
        .filter(
          (user) =>
            user._id !== currentUser?._id &&
            (user.firstname?.toLowerCase().includes(term) ||
              user.lastname?.toLowerCase().includes(term) ||
              user.email?.toLowerCase().includes(term))
        )
        .map((user) => ({ user, chatId: user._id }));
    }
  }

  const items = getData();

  return (
    <div style={{ flex: 1, overflowY: "auto" }}>
      {items.length === 0 && (
        <div style={{ padding: "40px 20px", textAlign: "center", color: "#64748b", fontSize: "14px" }}>
          <i className="fa-solid fa-user-group" style={{ fontSize: "28px", marginBottom: "10px", display: "block", color: "#475569" }}></i>
          {searchKey ? "No users match your search" : "No chats yet. Search for users to start chatting!"}
        </div>
      )}
      {items.map(({ user, chatId }) => {
        const hasExistingChat = allChats.some(
          (chat) =>
            chat.members &&
            chat.members.some((m) => m._id === user._id)
        );
        const isOnline = onlineUser.includes(user._id);
        const isSelected = isSelectedChat(user);

        return (
          <div
            className="user-search-filter"
            onClick={() => openChat(user._id)}
            key={chatId}
          >
            <div
              className={isSelected ? "selected-user" : "filtered-user"}
            >
              <div className="filter-user-display">
                <div className="user-avatar-wrapper">
                  {user.profilePic ? (
                    <img
                      src={user.profilePic}
                      alt={formatName(user)}
                      className="user-profile-image"
                    />
                  ) : (
                    <div
                      className={
                        isSelected
                          ? "user-selected-avatar"
                          : "user-default-avatar"
                      }
                    >
                      {(user.firstname ? user.firstname.charAt(0).toUpperCase() : "") +
                        (user.lastname ? user.lastname.charAt(0).toUpperCase() : "")}
                    </div>
                  )}
                  {isOnline && <span className="online-indicator-dot"></span>}
                </div>

                <div className="filter-user-details">
                  <div className="user-display-name">{formatName(user)}</div>
                  <div className="user-display-email">
                    {getLastMessage(user._id) || user.email || ""}
                  </div>
                </div>

                <div className="user-meta-info">
                  {getLastMessageTimeStamp(user._id) && (
                    <div className="last-message-timestamp">
                      {getLastMessageTimeStamp(user._id)}
                    </div>
                  )}
                  {getUnreadMessageCount(user._id)}
                </div>

                {!hasExistingChat && (
                  <div className="user-start-chat" style={{ marginLeft: "6px" }}>
                    <button
                      className="user-start-chat-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        startNewChat(user._id);
                      }}
                    >
                      <i className="fa-solid fa-plus" style={{ marginRight: "4px" }}></i>
                      Chat
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default UsersList;
