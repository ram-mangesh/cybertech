import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { Home, Compass, Heart, MessageSquare, Bookmark, User, Film, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Sidebar() {
  const { isDark } = useTheme();
  const location = useLocation();
  const { logout } = useAuth();

  const menuItems = [
    { label: 'Home', icon: Home, path: '/home' },
    { label: 'Explore', icon: Compass, path: '/explore' },
    { label: 'Reels', icon: Film, path: '/reels' },
    { label: 'Messages', icon: MessageSquare, path: '/messages' },
    { label: 'Notifications', icon: Heart, path: '/notifications' },
    { label: 'Saved', icon: Bookmark, path: '/saved' },
    { label: 'Profile', icon: User, path: '/profile' },
  ];

  return (
    <aside className={`hidden lg:block w-64 border-r transition-colors sticky top-20 h-[calc(100vh-80px)] ${
      isDark
        ? 'bg-black border-gray-800 text-white'
        : 'bg-white border-gray-200 text-gray-900'
    }`}>
      <nav className="p-6 space-y-4">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-200 font-semibold ${
                isActive
                  ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-lg shadow-pink-500/20'
                  : isDark
                    ? 'text-gray-300 hover:bg-gray-900 hover:text-white'
                    : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
              }`}
            >
              <Icon className="w-6 h-6 flex-shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
        
        {/* Logout Button */}
        <button
          onClick={logout}
          className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-200 font-semibold mt-8 ${
            isDark
              ? 'text-red-400 hover:bg-red-500/10 hover:text-red-300'
              : 'text-red-500 hover:bg-red-50 hover:text-red-600'
          }`}
        >
          <LogOut className="w-6 h-6" />
          <span>Logout</span>
        </button>
      </nav>
    </aside>
  );
}
