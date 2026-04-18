import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Heart, MessageCircle, UserPlus, Video } from 'lucide-react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { notificationsAPI } from '../services/api';
import { formatDistanceToNow } from 'date-fns';

export default function NotificationsPage() {
  const { user, api } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.id) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 3000); // 3s polling
      return () => clearInterval(interval);
    }
  }, [user?.id]);

  const fetchNotifications = async () => {
    try {
      const response = await notificationsAPI.getNotifications(api, user.id);
      setNotifications(response.data);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const markRead = async (id) => {
    try {
      await notificationsAPI.markAsRead(api, id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
    } catch (error) {
      console.error('Error marking as read:', error);
    }
  };

  const getIconByType = (type) => {
    switch (type) {
      case 'LIKE_POST':
      case 'LIKE_REEL':
      case 'LIKE_COMMENT':
        return <Heart className="w-5 h-5 text-red-500" />;
      case 'COMMENT_POST':
      case 'COMMENT_REEL':
        return <MessageCircle className="w-5 h-5 text-blue-500" />;
      case 'SHARE_REEL':
        return <Video className="w-5 h-5 text-purple-500" />;
      case 'FOLLOW':
        return <UserPlus className="w-5 h-5 text-green-500" />;
      default:
        return <Heart className="w-5 h-5 text-gray-500" />;
    }
  };

  const formatTimestamp = (timestamp) => {
    try {
      return formatDistanceToNow(new Date(timestamp), { addSuffix: true });
    } catch (e) {
      return 'just now';
    }
  };

  return (
    <div className={`min-h-screen transition-colors ${isDark ? 'bg-black text-white' : 'bg-white text-black'}`}>
      <Navbar />
      
      <div className="flex">
        <Sidebar />

        <main className="flex-1 max-w-2xl mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold mb-8">Notifications</h1>

          {loading ? (
            <div className="flex justify-center py-12">
              <div className="w-10 h-10 border-4 border-pink-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : notifications.length === 0 ? (
            <div className="text-center py-12">
              <p className={isDark ? 'text-gray-400' : 'text-gray-600'}>No notifications yet</p>
            </div>
          ) : (
            <div className="space-y-0">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  onClick={async () => {
                    // Mark as read first
                    if (!notification.isRead) await markRead(notification.id);
                    
                    // Handle navigation
                    switch (notification.type) {
                      case 'FOLLOW':
                        navigate(`/profile/${notification.sender.id}`);
                        break;
                      case 'LIKE_POST':
                      case 'COMMENT_POST':
                        navigate(`/`); // Navigate to home or specific post if targetId is clear
                        break;
                      case 'LIKE_REEL':
                      case 'COMMENT_REEL':
                      case 'SHARE_REEL':
                        navigate('/reels');
                        break;
                      default:
                        break;
                    }
                  }}
                  className={`p-4 border-b ${isDark ? 'border-gray-800 hover:bg-gray-900' : 'border-gray-200 hover:bg-gray-50'} transition cursor-pointer flex items-center gap-3 ${!notification.isRead ? (isDark ? 'bg-blue-500/5' : 'bg-blue-50') : ''}`}
                >
                  {/* Icon */}
                  <div className={`p-2 rounded-full ${isDark ? 'bg-gray-900' : 'bg-gray-100'}`}>
                    {getIconByType(notification.type)}
                  </div>

                  {/* User Avatar */}
                  <div className="relative">
                    <img
                      src={notification.sender.image || 'https://via.placeholder.com/150'}
                      alt={notification.sender.firstName}
                      className="w-10 h-10 rounded-full object-cover border"
                    />
                    {!notification.isRead && (
                      <div className="absolute -top-1 -right-1 w-3 h-3 bg-blue-500 rounded-full border-2 border-white"></div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1">
                    <p>
                      <span className="font-semibold">{notification.sender.firstName} {notification.sender.lastName}</span>{' '}
                      <span className={isDark ? 'text-gray-400' : 'text-gray-600'}>
                        {notification.message}
                      </span>
                    </p>
                    <p className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                      {formatTimestamp(notification.timestamp)}
                    </p>
                  </div>

                  {/* Action Button */}
                  {notification.type === 'FOLLOW' && (
                    <button className="px-6 py-1 bg-pink-500 text-white rounded-lg font-semibold hover:bg-pink-600 transition text-sm">
                      Follow Back
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
