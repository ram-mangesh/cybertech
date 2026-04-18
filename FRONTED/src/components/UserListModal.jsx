import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { usersAPI } from '../services/api';
import { X } from 'lucide-react';

export default function UserListModal({ isOpen, userIds, title, onClose, users = null }) {
  const { api, user } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const [userList, setUserList] = useState(users || []);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (users) {
        setUserList(users);
      } else if (userIds?.length > 0) {
        fetchUserList();
      }
    }
  }, [isOpen, userIds, users]);

  const fetchUserList = async () => {
    try {
      setLoading(true);
      const allUsersResponse = await usersAPI.getAllUsers(api);
      const allUsers = allUsersResponse.data.content || allUsersResponse.data;
      if (Array.isArray(allUsers)) {
          const filtered = allUsers.filter(u => userIds.includes(u.id));
          setUserList(filtered);
      }
    } catch (error) {
      console.error('Failed to load user list');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur p-4" onClick={onClose}>
      <div 
        className={`w-full max-w-sm rounded-xl overflow-hidden shadow-2xl ${isDark ? 'bg-gray-900 border border-gray-800' : 'bg-white'}`}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className={`p-4 border-b flex items-center justify-between ${isDark ? 'border-gray-800' : 'border-gray-200'}`}>
          <h2 className="font-bold text-lg">{title}</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-800 rounded-full transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* List */}
        <div className="max-h-96 overflow-y-auto">
          {loading ? (
            <div className="p-8 text-center text-gray-500">Loading...</div>
          ) : userList.length === 0 ? (
            <div className="p-8 text-center text-gray-500">No users found</div>
          ) : (
            userList.map((u) => (
              <div 
                key={u.id}
                className={`flex items-center gap-3 p-4 border-b cursor-pointer hover:${isDark ? 'bg-gray-800' : 'bg-gray-50'} transition ${isDark ? 'border-gray-800' : 'border-gray-200'}`}
                onClick={() => {
                  navigate(`/profile/${u.id}`);
                  onClose();
                }}
              >
                <img
                  src={u.profileImage || 'https://via.placeholder.com/40'}
                  alt={u.firstName}
                  className="w-10 h-10 rounded-full object-cover"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold truncate">{u.firstName} {u.lastName}</p>
                  <p className="text-xs text-gray-500 truncate">{u.email}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
