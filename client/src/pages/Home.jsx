import { useSelector } from 'react-redux';
import Header from './homecomponents/Header';
import Sidebar from './homecomponents/Sidebar';
import ChatArea from './homecomponents/Chat';
import { io } from 'socket.io-client';
import { useEffect, useState } from "react";

const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || process.env.REACT_APP_API_URL || 'http://localhost:5000/';
const socket = io(SOCKET_URL);

function Home() {
    const { selectedChat, user } = useSelector(state => state.userReducer);
    const [onlineUser, setOnlineUser] = useState([]);

    useEffect(() => {
        if (user && user._id) {
            socket.emit('join-room', user._id);
            socket.emit('user-login', user._id);

            const handleOnlineUsers = (onlineusers) => {
                setOnlineUser(onlineusers || []);
            };

            socket.on('online-users', handleOnlineUsers);
            socket.on('online-users-updated', handleOnlineUsers);

            return () => {
                socket.off('online-users', handleOnlineUsers);
                socket.off('online-users-updated', handleOnlineUsers);
            };
        }
    }, [user]);

    return (
        <div className="home-page">
            <Header socket={socket} />
            <div className="main-content">
                <Sidebar socket={socket} onlineUser={onlineUser} />
                {selectedChat ? (
                    <ChatArea socket={socket} onlineUser={onlineUser} />
                ) : (
                    <div className="app-chat-area" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <div className="chat-empty-state">
                            <div className="chat-empty-icon">
                                <i className="fa-solid fa-comments"></i>
                            </div>
                            <h2 style={{ color: '#ffffff', fontWeight: 800, fontSize: '24px' }}>
                                Welcome to QuickChat, {user?.firstname || 'Friend'}!
                            </h2>
                            <p style={{ maxWidth: '420px', lineHeight: 1.6 }}>
                                Select an active conversation from the sidebar or search for someone by name or email to start a real-time chat.
                            </p>
                            <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                                <span style={{ padding: '6px 14px', background: 'rgba(99, 102, 241, 0.1)', color: '#818cf8', borderRadius: '9999px', fontSize: '12px', fontWeight: 600 }}>
                                    <i className="fa-solid fa-bolt" style={{ marginRight: '6px' }}></i> Instant Messaging
                                </span>
                                <span style={{ padding: '6px 14px', background: 'rgba(16, 185, 129, 0.1)', color: '#34d399', borderRadius: '9999px', fontSize: '12px', fontWeight: 600 }}>
                                    <i className="fa-solid fa-circle-check" style={{ marginRight: '6px' }}></i> End-to-End Delivery
                                </span>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default Home;