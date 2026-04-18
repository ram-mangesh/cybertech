import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { usersAPI, postsAPI } from '../services/api';
import toast from 'react-hot-toast';
import { Search, User, Heart, X } from 'lucide-react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import PostCard from '../components/PostCard';

export default function ExplorePage() {
  const { api, user, followUser, unfollowUser } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [posts, setPosts] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState('posts'); // posts or people
  const [selectedPost, setSelectedPost] = useState(null);

  useEffect(() => {
    if (user?.id) {
      if (searchQuery.trim()) {
        handleSearch();
      } else {
        fetchTrendingPosts();
        fetchSuggestedUsers();
      }
    }
  }, [searchQuery, tab, user?.id]);

  const handleLikePost = async (postId, isLiked) => {
    try {
      await postsAPI.likePost(api, postId, user.id);
      // Update local state
      const updatedPosts = posts.map((post) =>
        post.id === postId
          ? {
              ...post,
              liked: isLiked
                ? post.liked.filter((u) => u.id !== user.id)
                : [...post.liked, user],
            }
          : post
      );
      setPosts(updatedPosts);
      if (selectedPost?.id === postId) {
          setSelectedPost(updatedPosts.find(p => p.id === postId));
      }
    } catch (error) {
      toast.error('Failed to like post');
    }
  };

  const handleSavePost = async (postId) => {
    try {
      await postsAPI.savePost(api, postId, user.id);
      toast.success('Action successful');
    } catch (error) {
      toast.error('Failed to save post');
    }
  };

  const handleDeletePost = async (postId) => {
    try {
      await postsAPI.deletePost(api, postId, user.id);
      setPosts((prev) => prev.filter((post) => post.id !== postId));
      setSelectedPost(null);
      toast.success('Post deleted');
    } catch (error) {
      toast.error('Failed to delete post');
    }
  };

  const handleFollow = async (targetId) => {
    try {
      if (user.following?.includes(targetId)) {
        await unfollowUser(targetId);
        toast.success('Unfollowed');
      } else {
        await followUser(targetId);
        toast.success('Followed');
      }
      fetchSuggestedUsers();
    } catch (e) {
      toast.error("Failed to update follow status");
    }
  };
  const handleSearch = async () => {
    setLoading(true);
    try {
      if (tab === 'posts') {
        const response = await postsAPI.getAllPosts(api);
        const data = response.data.content || response.data;
        const filtered = data.filter((post) =>
          post.caption?.toLowerCase().includes(searchQuery.toLowerCase())
        );
        setPosts(filtered);
      } else {
        const response = await usersAPI.searchUsers(api, searchQuery);
        setUsers(response.data.content || response.data);
      }
    } catch (error) {
      toast.error('Search failed');
    } finally {
      setLoading(false);
    }
  };

  const fetchTrendingPosts = async () => {
    try {
      const response = await postsAPI.getAllPosts(api);
      const data = response.data.content || response.data;
      setPosts(data.slice(0, 20));
    } catch (error) {
      console.error('Failed to fetch trending posts');
    }
  };

  const fetchSuggestedUsers = async () => {
    try {
      const response = await usersAPI.getAllUsers(api);
      const data = response.data.content || response.data;
      if (Array.isArray(data)) {
         setUsers(data.filter((u) => u.id !== user?.id).slice(0, 20));
      } else {
         setUsers([]);
      }
    } catch (error) {
      console.error('Failed to fetch suggested users');
      setUsers([]);
    }
  };


  return (
    <div className={`min-h-screen transition-colors ${isDark ? 'bg-black text-white' : 'bg-white text-black'}`}>
      <Navbar />
      
      <div className="flex">
        <Sidebar />

        <main className="flex-1 max-w-6xl mx-auto px-4 py-8">
          {/* Search Bar */}
          <div className="mb-8">
            <div className={`flex items-center gap-2 px-4 py-3 rounded-lg border ${isDark ? 'bg-gray-900 border-gray-800' : 'bg-gray-50 border-gray-200'}`}>
              <Search className="w-5 h-5 text-gray-500" />
              <input
                type="text"
                placeholder={`Search ${tab}...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`bg-transparent outline-none w-full ${isDark ? 'text-white placeholder-gray-500' : 'text-black placeholder-gray-600'}`}
              />
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-4 mb-8 border-b border-gray-800">
            <button
              onClick={() => setTab('posts')}
              className={`px-4 py-3 font-semibold border-b-2 transition ${
                tab === 'posts'
                  ? 'border-pink-500 text-pink-500'
                  : 'border-transparent text-gray-500'
              }`}
            >
              Posts
            </button>
            <button
              onClick={() => setTab('people')}
              className={`px-4 py-3 font-semibold border-b-2 transition ${
                tab === 'people'
                  ? 'border-pink-500 text-pink-500'
                  : 'border-transparent text-gray-500'
              }`}
            >
              People
            </button>
          </div>

          {/* Results */}
          {loading ? (
            <div className="text-center py-12">
              <p className={isDark ? 'text-gray-400' : 'text-gray-600'}>Searching...</p>
            </div>
          ) : tab === 'posts' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {posts.map((post) => (
                  <div
                    key={post.id}
                    onClick={() => setSelectedPost(post)}
                    className={`group relative overflow-hidden rounded-lg cursor-pointer ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}
                  >
                  <img
                    src={post.image}
                    alt="Post"
                    className="w-full h-72 object-cover group-hover:scale-110 transition"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition flex items-center justify-center gap-8 opacity-0 group-hover:opacity-100">
                    <div className="text-white text-center">
                      <Heart className="w-6 h-6 mx-auto mb-2" />
                      <span className="font-semibold">{post.liked?.length || 0}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {users.map((suggestedUser) => (
                <div
                  key={suggestedUser.id}
                  className={`p-6 rounded-lg border text-center ${isDark ? 'bg-gray-900 border-gray-800' : 'bg-gray-50 border-gray-200'}`}
                >
                  <img
                    src={suggestedUser.profileImage || 'https://via.placeholder.com/80'}
                    alt={suggestedUser.firstName}
                    onClick={() => navigate(`/profile/${suggestedUser.id}`)}
                    className="w-20 h-20 rounded-full mx-auto mb-4 object-cover cursor-pointer hover:opacity-80 transition"
                  />
                  <h3 className="font-semibold cursor-pointer hover:underline" onClick={() => navigate(`/profile/${suggestedUser.id}`)}>
                    {suggestedUser.firstName} {suggestedUser.lastName}
                  </h3>
                  <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'} mb-4`}>
                    @{suggestedUser.email?.split('@')[0] || 'user'}
                  </p>
                  <button 
                    onClick={() => handleFollow(suggestedUser.id)}
                    className={`w-full py-2 rounded-lg transition font-semibold ${
                      user.following?.includes(suggestedUser.id)
                      ? 'bg-gray-700 text-white'
                      : 'bg-pink-500 text-white hover:bg-pink-600'
                    }`}
                  >
                    {user.following?.includes(suggestedUser.id) ? 'Following' : 'Follow'}
                  </button>
                </div>
              ))}
            </div>
          )}

          {posts.length === 0 && users.length === 0 && !loading && (
            <div className="text-center py-12">
              <p className={isDark ? 'text-gray-400' : 'text-gray-600'}>No results found</p>
            </div>
          )}
        </main>
      </div>
      {/* View Post Modal */}
      {selectedPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur p-4" onClick={() => setSelectedPost(null)}>
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-lg relative" onClick={e => e.stopPropagation()}>
            <button 
              onClick={() => setSelectedPost(null)}
              className="absolute top-4 right-4 z-[60] bg-black/50 p-2 rounded-full text-white hover:bg-black transition"
            >
              <X className="w-6 h-6" />
            </button>
            <PostCard
              post={selectedPost}
              currentUserId={user.id}
              onLike={() => handleLikePost(selectedPost.id, selectedPost.liked?.some(u => u.id === user.id))}
              onSave={() => handleSavePost(selectedPost.id)}
              onDelete={() => handleDeletePost(selectedPost.id)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
