import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { messagesAPI } from '../services/api';
import toast from 'react-hot-toast';
import { Send, Phone, Video, Info, Trash2, ArrowLeft } from 'lucide-react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import SockJS from 'sockjs-client';
import { Client } from '@stomp/stompjs';

export default function MessagesPage() {
  const { api, user } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const [chats, setChats] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [stompClient, setStompClient] = useState(null);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // Setup Global WebSocket
  useEffect(() => {
    const socket = new SockJS('http://localhost:8086/ws'); // Change to server URL if in production
    const client = new Client({
      webSocketFactory: () => socket,
      onConnect: () => {
        console.log('Connected to STOMP messaging broker');
      },
      onStompError: (frame) => {
        console.error('Broker reported error: ' + frame.headers['message']);
      }
    });

    client.activate();
    setStompClient(client);

    return () => {
      client.deactivate();
    };
  }, []);

  useEffect(() => {
    fetchChats();
    // Keep 15s poll just for online status updates, but rely on websockets for messages
    const interval = setInterval(fetchChats, 15000); 
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (selectedChat) {
      fetchMessages(selectedChat.id);
    }
  }, [selectedChat]);

  // Handle WebSocket Subscriptions
  useEffect(() => {
    let subscription = null;
    
    // Check if client is connected. If not, wait for it or trigger manually on connect callback.
    // For simplicity, we ensure subscription is active
    if (stompClient && stompClient.connected && selectedChat) {
      subscription = stompClient.subscribe(`/topic/chat/${selectedChat.id}`, (msg) => {
        if (msg.body) {
           const newMsg = JSON.parse(msg.body);
           setMessages(prev => {
             // Avoid duplicate additions
             if (prev.some(m => m.id === newMsg.id)) return prev;
             return [...prev, newMsg];
           });
           fetchChats(); // Refresh chat list (moves recent to top visually)
        }
      });
    }

    return () => {
      if (subscription) {
         subscription.unsubscribe();
      }
    };
  }, [stompClient, selectedChat]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchChats = async () => {
    try {
      setLoading(true);
      const response = await messagesAPI.getUserChats(api, user.id);
      const allChats = response.data || [];
      setChats(allChats);
    } catch (error) {
      toast.error('Failed to load chats');
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (chatId) => {
    if (!chatId) return;
    try {
      const response = await messagesAPI.getChatMessages(api, chatId);
      const data = response.data.content || response.data;
      if (Array.isArray(data)) {
        // Filter out messages that current user has "deleted for me"
        const filtered = data.filter(m => !m.deletedByUsers?.includes(user?.id));
        setMessages(filtered);
      } else {
        setMessages([]);
      }
    } catch (error) {
      console.error('Failed to load messages', error);
      toast.error('Failed to load messages');
    }
  };

  const isOnline = (lastActive) => {
    if (!lastActive) return false;
    return Date.now() - lastActive < 5 * 60 * 1000;
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedChat) return;

    try {
      await messagesAPI.sendMessage(api, selectedChat.id, user.id, newMessage);
      setNewMessage('');
      await fetchMessages(selectedChat.id);
    } catch (error) {
      toast.error('Failed to send message');
    }
  };

  const handleDeleteMessage = async (messageId) => {
    if (!window.confirm('Delete this message?')) return;
    try {
      await messagesAPI.deleteMessage(api, messageId, user.id);
      toast.success('Message deleted');
      await fetchMessages(selectedChat.id);
    } catch (error) {
       toast.error('Failed to delete message');
    }
  };

  const handleClearChat = async () => {
    if (!selectedChat) return;
    if (!window.confirm('Are you sure you want to clear ALL messages in this chat for YOU? This cannot be undone for your side.')) return;
    
    try {
      await messagesAPI.clearChat(api, selectedChat.id, user.id);
      toast.success('Chat cleared for you');
      setMessages([]);
    } catch (error) {
       toast.error('Failed to clear chat');
    }
  };

  const handleDeleteChat = async (e, chatId) => {
    e.stopPropagation();
    if (!window.confirm('Delete this conversation for you?')) return;
    try {
      await messagesAPI.deleteChat(api, chatId, user.id);
      toast.success('Conversation deleted for you');
      if (selectedChat?.id === chatId) setSelectedChat(null);
      fetchChats();
    } catch (error) {
       toast.error('Failed to delete conversation');
    }
  };

  const handleStartCall = async (type) => {
    if (!selectedChat || !user) return;
    const otherUser = selectedChat.user?.find(u => u.id !== user.id);
    
    // Dispatch global event for local UI feedback (Sender side)
    window.dispatchEvent(new CustomEvent('start-call', { 
        detail: { type, targetUser: otherUser, chatId: selectedChat.id } 
    }));

    // Signal the other user via backend
    try {
      await messagesAPI.sendMessage(api, selectedChat.id, user.id, `CALL_INIT:${type}`);
      toast(`Calling ${otherUser?.firstName}...`, { icon: type === 'video' ? '📹' : '📞' });
    } catch (error) {
       toast.error("Failed to start call");
    }
  };

  return (
    <div className={`min-h-screen transition-colors ${isDark ? 'bg-black text-white' : 'bg-white text-black'}`}>
      <Navbar />
      
      <div className="flex">
        <Sidebar />

        <main className="flex-1 flex">
          {/* Chats List */}
          <div className={`w-full md:w-80 border-r ${isDark ? 'border-gray-800' : 'border-gray-200'} ${selectedChat ? 'hidden md:flex' : 'flex'} flex-col h-[calc(100vh-64px)]`}>
            <div className="p-4 border-b border-gray-800">
              <h2 className="text-2xl font-bold">Messages</h2>
            </div>
            <div className="flex-1 overflow-y-auto">
              {chats.map((chat) => {
                const otherUser = chat.user?.find(u => u.id !== user.id);
                const online = isOnline(otherUser?.lastActive);
                
                return (
                  <div
                    key={chat.id}
                    onClick={() => setSelectedChat(chat)}
                    className={`group p-4 cursor-pointer border-b transition ${
                      selectedChat?.id === chat.id
                        ? isDark ? 'bg-gray-900' : 'bg-gray-100'
                        : ''
                    } hover:${isDark ? 'bg-gray-900' : 'bg-gray-100'}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <img
                          src={otherUser?.profileImage || 'https://via.placeholder.com/48'}
                          alt="Chat"
                          className="w-12 h-12 rounded-full object-cover"
                        />
                        {online && (
                          <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold">
                          {otherUser?.firstName || 'Chat User'}
                        </p>
                        <p className={`text-xs ${isDark ? online ? 'text-green-500' : 'text-gray-500' : online ? 'text-green-600' : 'text-gray-600'}`}>
                          {online ? 'Online' : otherUser?.lastActive ? `Active ${formatDistanceToNow(otherUser.lastActive)} ago` : 'Active Now'}
                        </p>
                      </div>
                    
                    {/* Delete Chat Button (Visible on hover) */}
                    <button
                      onClick={(e) => handleDeleteChat(e, chat.id)}
                      className="opacity-0 group-hover:opacity-100 p-2 text-red-500 hover:bg-red-500/10 rounded-full transition"
                      title="Delete Conversation"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Chat Area */}
          <div className={`flex-1 flex flex-col h-[calc(100vh-64px)] ${selectedChat ? 'flex' : 'hidden md:flex'}`}>
            {selectedChat ? (() => {
                const otherUserInChat = selectedChat.user?.find(u => u.id !== user.id);
                const chatOnline = isOnline(otherUserInChat?.lastActive);
                
                return (
              <>
                {/* Chat Header */}
                <div className={`p-4 border-b ${isDark ? 'border-gray-800' : 'border-gray-200'} flex items-center justify-between`}>
                  <div className="flex items-center gap-3">
                    {/* Back button for mobile */}
                    <button 
                      onClick={() => setSelectedChat(null)}
                      className="md:hidden p-1 hover:bg-gray-800 rounded-full transition"
                    >
                      <ArrowLeft className="w-6 h-6" />
                    </button>
                    
                    <div 
                      className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition"
                      onClick={() => {
                       if (otherUserInChat) navigate(`/profile/${otherUserInChat.id}`);
                    }}
                  >
                    <img
                      src={otherUserInChat?.profileImage || 'https://via.placeholder.com/48'}
                      alt="User"
                      className="w-10 h-10 rounded-full object-cover"
                    />
                    <div>
                      <p className="font-semibold">
                        {otherUserInChat?.firstName} {otherUserInChat?.lastName}
                      </p>
                      <p className={`text-xs ${chatOnline ? 'text-green-500' : isDark ? 'text-gray-500' : 'text-gray-600'}`}>
                        {chatOnline ? 'Online' : otherUserInChat?.lastActive ? `Active ${formatDistanceToNow(otherUserInChat.lastActive)} ago` : 'Active now'}
                      </p>
                    </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => handleStartCall('audio')}
                      className="p-2 rounded-full hover:bg-gray-800 transition"
                    >
                      <Phone className="w-5 h-5" />
                    </button>
                    <button 
                      onClick={() => handleStartCall('video')}
                      className="p-2 rounded-full hover:bg-gray-800 transition"
                    >
                      <Video className="w-5 h-5" />
                    </button>
                    <button 
                      onClick={handleClearChat}
                      className="p-2 rounded-full hover:bg-red-500/20 text-red-500 transition"
                      title="Clear Chat"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                    <button className="p-2 rounded-full hover:bg-gray-800 transition">
                      <Info className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {messages.map((message) => (
                    <div
                      key={message.id || Math.random()}
                      className={`flex ${message.user?.id === user?.id ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`group relative max-w-xs px-4 py-2 rounded-lg shadow-sm ${
                          message.user?.id === user?.id
                            ? 'bg-pink-500 text-white'
                            : isDark ? 'bg-gray-800 text-white' : 'bg-gray-200 text-black'
                        }`}
                      >
                        {message.user?.id === user?.id && (
                          <button
                            onClick={() => handleDeleteMessage(message.id)}
                            className="absolute -left-8 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition p-1 text-red-500 hover:bg-gray-800 rounded"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                        <p>{message.content}</p>
                        
                        {/* Render Shared Post */}
                        {message.post && (
                          <div 
                            onClick={() => navigate(`/post/${message.post.id}`)}
                            className="mt-2 rounded-xl overflow-hidden bg-black border border-gray-700 cursor-pointer hover:opacity-90 transition group/post"
                          >
                            <div className="relative aspect-square max-h-[250px] w-full bg-gray-900 flex items-center justify-center">
                              <img
                                src={message.post.image || 'https://via.placeholder.com/300'}
                                className="w-full h-full object-cover"
                                alt="Shared post"
                              />
                            </div>
                            <div className={`p-2 text-xs truncate font-medium ${message.user?.id === user?.id ? 'bg-pink-600' : 'bg-gray-900'}`}>
                              {message.post.caption || 'View Post'}
                            </div>
                          </div>
                        )}

                        {/* Render Shared Reel */}
                        {message.reel && (
                          <div 
                            onClick={() => navigate('/reels')}
                            className="mt-2 rounded-xl overflow-hidden bg-black border border-gray-700 cursor-pointer hover:opacity-90 transition group/reel"
                          >
                            <div className="relative aspect-[9/16] max-h-[250px] w-full bg-gray-900 flex items-center justify-center">
                              <video
                                src={message.reel.video}
                                className="w-full h-full object-cover"
                              />
                              <div className="absolute inset-0 bg-black/20 group-hover/reel:bg-black/0 transition flex items-center justify-center">
                                <div className="p-2 bg-white/20 backdrop-blur-md rounded-full">
                                  <Video className="w-6 h-6 text-white fill-current" />
                                </div>
                              </div>
                            </div>
                            <div className={`p-2 text-xs truncate font-medium ${message.user?.id === user?.id ? 'bg-pink-600' : 'bg-gray-900'}`}>
                              {message.reel.title || 'View Reel'}
                            </div>
                          </div>
                        )}

                        <p className="text-[10px] opacity-70 mt-1 text-right">
                           {message.timestamp ? new Date(message.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : ''}
                        </p>
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>

                {/* Message Input */}
                <form onSubmit={handleSendMessage} className={`p-4 border-t ${isDark ? 'border-gray-800' : 'border-gray-200'} flex gap-2`}>
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Message..."
                    className={`flex-1 px-4 py-2 rounded-full border transition focus:outline-none focus:ring-2 focus:ring-pink-500 ${isDark ? 'bg-gray-900 border-gray-800 text-white' : 'bg-gray-50 border-gray-300 text-black'}`}
                  />
                  <button
                    type="submit"
                    className="p-2 bg-pink-500 text-white rounded-full hover:bg-pink-600 transition"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </form>
                </>
            );
          })() : (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  <p className={isDark ? 'text-gray-400' : 'text-gray-600'}>Select a chat to start messaging</p>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
