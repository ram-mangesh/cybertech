import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { usersAPI, messagesAPI, storiesAPI } from '../services/api';
import { X, Search, Send, CheckCircle2, Plus } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ShareModal({ isOpen, onClose, post }) {
  const { user, api } = useAuth();
  const { isDark } = useTheme();
  const [following, setFollowing] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (isOpen && user?.id) {
      fetchFollowing();
    }
  }, [isOpen]);

  const fetchFollowing = async () => {
    try {
      setLoading(true);
      const response = await usersAPI.getFollowing(api, user.id);
      setFollowing(response.data || []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load friends');
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = following.filter(u => 
    (u?.firstName?.toLowerCase() || '').includes(searchQuery.toLowerCase()) ||
    (u?.lastName?.toLowerCase() || '').includes(searchQuery.toLowerCase())
  );

  const toggleUser = (userId) => {
    if (selectedUsers.includes(userId)) {
      setSelectedUsers(prev => prev.filter(id => id !== userId));
    } else {
      setSelectedUsers(prev => [...prev, userId]);
    }
  };

  const handleShareToStory = async () => {
    if (!user?.id) return;
    try {
      setSending(true);
      await storiesAPI.createStory(api, user.id, post.image || post.video, `Check out this post!`);
      toast.success('Added to your story!');
      onClose();
    } catch (err) {
      toast.error('Failed to add to story');
    } finally {
      setSending(false);
    }
  };

  const handleShare = async () => {
    if (selectedUsers.length === 0 || !user?.id) return;
    
    setSending(true);
    try {
      for (const targetUserId of selectedUsers) {
        // Use sharePost for visual embedding
        await messagesAPI.sharePost(api, user.id, targetUserId, post.id, "Shared a post");
      }
      toast.success(`Post shared!`);
      onClose();
    } catch (err) {
      console.error(err);
      toast.error('Failed to share post');
    } finally {
      setSending(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
      
      {/* Modal Card */}
      <div className={`${isDark ? 'bg-gray-900 border-gray-800 text-white' : 'bg-white border-gray-200 text-black'} relative w-full max-w-md border rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh] animate-in zoom-in-95 duration-200`}>
        
        {/* Header */}
        <div className="p-4 border-b border-gray-800 flex items-center justify-between">
          <h2 className="text-xl font-bold">Share Post</h2>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Search */}
        <div className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input 
              type="text" 
              placeholder="Search people..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full ${isDark ? 'bg-gray-800' : 'bg-gray-100'} rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 transition`}
            />
          </div>
        </div>

        {/* User List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
          {/* Add to Story Option */}
          {!searchQuery && (
            <div 
              className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer hover:${isDark ? 'bg-white/10' : 'bg-gray-100'} transition border-b border-gray-800 pb-4 mb-2`}
              onClick={handleShareToStory}
            >
              <div className="relative">
                <img src={user?.profileImage || 'https://via.placeholder.com/48'} className="w-10 h-10 rounded-full border-2 border-pink-500 p-0.5" alt="me"/>
                <div className="absolute bottom-0 right-0 bg-blue-500 rounded-full p-0.5 border border-black text-white">
                  <Plus className="w-2 h-2" />
                </div>
              </div>
              <span className="font-bold">Add to your story</span>
            </div>
          )}

          {loading ? (
            <div className="text-center py-10 text-gray-400">Loading friends...</div>
          ) : filteredUsers.length === 0 ? (
            <div className="text-center py-10 text-gray-400">No users found</div>
          ) : (
            filteredUsers.map(u => (
              <div 
                key={u?.id} 
                className={`flex items-center justify-between p-3 rounded-xl cursor-pointer hover:${isDark ? 'bg-white/5' : 'bg-gray-50'} transition ${selectedUsers.includes(u?.id) ? (isDark ? 'bg-white/10' : 'bg-gray-50') : ''}`}
                onClick={() => toggleUser(u?.id)}
              >
                <div className="flex items-center gap-3">
                  <img src={u?.profileImage || 'https://via.placeholder.com/48'} className="w-10 h-10 rounded-full object-cover" alt="p"/>
                  <span className="font-medium">{u?.firstName} {u?.lastName}</span>
                </div>
                {selectedUsers.includes(u?.id) ? (
                  <CheckCircle2 className="w-6 h-6 text-pink-500 fill-current bg-white rounded-full" />
                ) : (
                  <div className="w-6 h-6 border-2 border-gray-600 rounded-full"></div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-800">
          <button 
            disabled={selectedUsers.length === 0 || sending}
            onClick={handleShare}
            className={`w-full py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition ${selectedUsers.length > 0 ? 'bg-pink-500 text-white hover:bg-pink-600' : 'bg-gray-700 text-gray-400 cursor-not-allowed'} disabled:opacity-50`}
          >
            {sending ? 'Sharing...' : (
              <>
                <Send className="w-5 h-5" />
                Send {selectedUsers.length > 0 ? `to ${selectedUsers.length} people` : ''}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
