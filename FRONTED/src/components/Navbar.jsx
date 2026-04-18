import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Home, MessageSquare, Heart, User, LogOut, Search, Plus, Menu } from 'lucide-react';

export default function Navbar({ onCreateClick }) {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [showMenu, setShowMenu] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className={`sticky top-0 z-40 border-b ${isDark ? 'border-gray-800 bg-black/95 backdrop-blur' : 'border-gray-200 bg-white/95 backdrop-blur'}`}>
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/home" className="text-2xl font-bold bg-gradient-to-r from-pink-500 via-purple-500 to-orange-400 bg-clip-text text-transparent">
            InstaClone
          </Link>

          {/* Search Bar - Hidden on mobile */}
          <div className="hidden md:flex flex-1 max-w-xs mx-8">
            <div className={`flex items-center gap-2 px-4 py-2 rounded-full border ${isDark ? 'bg-gray-900 border-gray-800' : 'bg-gray-100 border-gray-300'}`}>
              <Search className="w-4 h-4 text-gray-500" />
              <input
                type="text"
                placeholder="Search..."
                className={`bg-transparent outline-none w-full text-sm ${isDark ? 'text-white placeholder-gray-500' : 'text-black placeholder-gray-600'}`}
              />
            </div>
          </div>

          {/* Navigation Icons */}
          <div className="flex items-center gap-6">
            {/* Home */}
            <Link to="/home" className={`p-2 rounded-lg transition hover:${isDark ? 'bg-gray-900' : 'bg-gray-100'}`}>
              <Home className="w-6 h-6" />
            </Link>

            {/* Messages */}
            <Link to="/messages" className={`p-2 rounded-lg transition hover:${isDark ? 'bg-gray-900' : 'bg-gray-100'}`}>
              <MessageSquare className="w-6 h-6" />
            </Link>

            {/* Create Post */}
            <button
              onClick={onCreateClick}
              className="p-2 rounded-lg transition hover:bg-pink-500/10"
            >
              <Plus className="w-6 h-6" />
            </button>

            {/* Notifications */}
            <Link to="/notifications" className={`p-2 rounded-lg transition hover:${isDark ? 'bg-gray-900' : 'bg-gray-100'}`}>
              <Heart className="w-6 h-6" />
            </Link>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className={`p-2 rounded-lg transition hover:${isDark ? 'bg-gray-900' : 'bg-gray-100'}`}
            >
              {isDark ? '☀️' : '🌙'}
            </button>

            {/* Profile Menu */}
            <div className="relative">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className={`p-2 rounded-full border-2 ${isDark ? 'border-gray-800' : 'border-gray-300'}`}
              >
                <img
                  src={user?.profileImage || 'https://via.placeholder.com/32'}
                  alt={user?.firstName}
                  className="w-6 h-6 rounded-full object-cover"
                />
              </button>

              {/* Dropdown Menu */}
              {showMenu && (
                <div className={`absolute right-0 mt-2 w-48 rounded-lg shadow-xl ${isDark ? 'bg-gray-900 border border-gray-800' : 'bg-white border border-gray-200'}`}>
                  <div className="p-3">
                    <p className="font-semibold">{user?.firstName} {user?.lastName}</p>
                    <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{user?.email}</p>
                  </div>
                  <div className={`border-t ${isDark ? 'border-gray-800' : 'border-gray-200'}`}>
                    <Link
                      to={`/profile/${user?.id}`}
                      className={`block px-4 py-2 hover:${isDark ? 'bg-gray-800' : 'bg-gray-100'} transition`}
                      onClick={() => setShowMenu(false)}
                    >
                      Profile
                    </Link>
                    <Link
                      to="/saved"
                      className={`block px-4 py-2 hover:${isDark ? 'bg-gray-800' : 'bg-gray-100'} transition`}
                      onClick={() => setShowMenu(false)}
                    >
                      Saved Posts
                    </Link>
                    <button
                      onClick={handleLogout}
                      className={`w-full text-left px-4 py-2 hover:${isDark ? 'bg-gray-800' : 'bg-gray-100'} transition flex items-center gap-2`}
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
