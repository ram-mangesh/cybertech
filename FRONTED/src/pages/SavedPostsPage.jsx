import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { usersAPI } from '../services/api';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import PostCard from '../components/PostCard';

export default function SavedPostsPage() {
  const { user, api } = useAuth();
  const { isDark } = useTheme();
  const [savedPosts, setSavedPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSavedPosts();
  }, []);

  const fetchSavedPosts = async () => {
    try {
      setLoading(true);
      const response = await usersAPI.getSavedPosts(api, user.id);
      setSavedPosts(response.data);
    } catch (error) {
      toast.error('Failed to load saved posts');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`min-h-screen transition-colors ${isDark ? 'bg-black text-white' : 'bg-white text-black'}`}>
      <Navbar />
      
      <div className="flex">
        <Sidebar />

        <main className="flex-1 max-w-2xl mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold mb-8">Saved Posts</h1>

          {loading ? (
            <div className="text-center py-12">
              <p className={isDark ? 'text-gray-400' : 'text-gray-600'}>Loading saved posts...</p>
            </div>
          ) : savedPosts.length === 0 ? (
            <div className="text-center py-12">
              <p className={isDark ? 'text-gray-400' : 'text-gray-600'}>You haven't saved any posts yet</p>
            </div>
          ) : (
            <div className="space-y-6">
              {savedPosts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  currentUserId={user.id}
                  onLike={() => {}}
                  onSave={() => {}}
                  onDelete={() => {}}
                />
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
