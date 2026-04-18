import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { postsAPI } from '../services/api';
import toast from 'react-hot-toast';
import { Heart, MessageCircle, Share2, Bookmark, Search } from 'lucide-react';
import PostCard from '../components/PostCard';
import CreatePostModal from '../components/CreatePostModal';
import StoryCarousel from '../components/StoryCarousel';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';

export default function HomePage() {
  const { user, api } = useAuth();
  const { isDark } = useTheme();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [createType, setCreateType] = useState('post');
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [refreshStories, setRefreshStories] = useState(0);

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const response = await postsAPI.getAllPosts(api, page, 10);
      if (page === 0) {
        setPosts(response.data.content || response.data);
      } else {
        setPosts((prev) => [...prev, ...(response.data.content || response.data)]);
      }
      setHasMore(response.data.content?.length === 10 || false);
    } catch (error) {
      toast.error('Failed to load posts');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handlePostCreated = async () => {
    setShowCreatePost(false);
    setPage(0);
    setRefreshStories(prev => prev + 1);
    await fetchPosts();
  };

  const handleLikePost = async (postId, isLiked) => {
    try {
      await postsAPI.likePost(api, postId, user.id);
      // Update UI
      setPosts((prev) =>
        prev.map((post) =>
          post.id === postId
            ? {
                ...post,
                liked: isLiked
                  ? post.liked.filter((u) => u.id !== user.id)
                  : [...post.liked, user],
              }
            : post
        )
      );
    } catch (error) {
      toast.error('Failed to like post');
    }
  };

  const handleSavePost = async (postId, isSaved) => {
    try {
      await postsAPI.savePost(api, postId, user.id);
      toast.success(isSaved ? 'Post unsaved' : 'Post saved');
    } catch (error) {
      toast.error('Failed to save post');
    }
  };

  const handleDeletePost = async (postId) => {
    try {
      await postsAPI.deletePost(api, postId, user.id);
      setPosts((prev) => prev.filter((post) => post.id !== postId));
      toast.success('Post deleted');
    } catch (error) {
      toast.error('Failed to delete post');
    }
  };

  return (
    <div className={`min-h-screen transition-colors ${isDark ? 'bg-black text-white' : 'bg-white text-black'}`}>
      <Navbar onCreateClick={() => setShowCreatePost(true)} />
      
      <div className="flex">
        <Sidebar />

        {/* Main Feed */}
        <main className="flex-1 max-w-2xl mx-auto px-4 py-8">
          {/* Stories */}
          <StoryCarousel 
            onAddStory={() => {setCreateType('story'); setShowCreatePost(true);}} 
            refreshTrigger={refreshStories}
          />

          {/* Create Post Card */}
          <div className={`${isDark ? 'bg-gray-900 border-gray-800' : 'bg-gray-50 border-gray-200'} border rounded-lg p-4 mb-6 flex items-center gap-4 cursor-pointer`} onClick={() => {setCreateType('post'); setShowCreatePost(true);}}>
            <img
              src={user?.profileImage || 'https://via.placeholder.com/48'}
              alt={user?.firstName}
              className="w-12 h-12 rounded-full object-cover"
            />
            <div className={`flex-1 ${isDark ? 'bg-gray-800' : 'bg-white'} rounded-full px-4 py-2`}>
              <p className={isDark ? 'text-gray-400' : 'text-gray-600'}>What's on your mind?</p>
            </div>
          </div>

          {/* Posts Feed */}
          <div className="space-y-6">
            {loading && posts.length === 0 ? (
              <div className="text-center py-12">
                <p className={isDark ? 'text-gray-400' : 'text-gray-600'}>Loading posts...</p>
              </div>
            ) : posts.length === 0 ? (
              <div className="text-center py-12">
                <p className={isDark ? 'text-gray-400' : 'text-gray-600'}>No posts yet. Follow some users to see their posts!</p>
              </div>
            ) : (
              posts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  currentUserId={user.id}
                  onLike={() => handleLikePost(post.id, post.liked.some((u) => u.id === user.id))}
                  onSave={() => handleSavePost(post.id, false)}
                  onDelete={() => handleDeletePost(post.id)}
                />
              ))
            )}
          </div>

          {/* Load More */}
          {hasMore && (
            <div className="text-center mt-8">
              <button
                onClick={() => {
                  setPage((p) => p + 1);
                  fetchPosts();
                }}
                className="px-6 py-2 bg-pink-500 text-white rounded-lg hover:bg-pink-600 transition"
              >
                Load More
              </button>
            </div>
          )}
        </main>

        {/* Right Sidebar - Suggestions */}
        <aside className="hidden lg:block w-80 px-4 py-8">
          <div className={`${isDark ? 'bg-gray-900 border-gray-800' : 'bg-gray-50 border-gray-200'} border rounded-lg p-4 sticky top-20`}>
            <h3 className="font-bold text-lg mb-4">Suggestions for you</h3>
            {/* Add suggested users here */}
          </div>
        </aside>
      </div>

      {/* Create Post Modal */}
      {showCreatePost && (
        <CreatePostModal
          isOpen={showCreatePost}
          onClose={() => setShowCreatePost(false)}
          onPostCreated={handlePostCreated}
          defaultTab={createType}
        />
      )}
    </div>
  );
}
