import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { usersAPI, postsAPI, messagesAPI } from '../services/api';
import toast from 'react-hot-toast';
import { Heart, MessageCircle, MoreVertical, Grid3x3, Bookmark, Film, Repeat2 } from 'lucide-react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import EditProfileModal from '../components/EditProfileModal';
import PostCard from '../components/PostCard';
import UserListModal from '../components/UserListModal';

export default function ProfilePage() {
  const { userId } = useParams();
  const { user, api, followUser, unfollowUser } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [savedPosts, setSavedPosts] = useState([]);
  const [tab, setTab] = useState('posts');
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedPost, setSelectedPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showFollowers, setShowFollowers] = useState(false);
  const [showFollowing, setShowFollowing] = useState(false);

  const isOwnProfile = !userId || parseInt(userId) === user?.id;
  const isFollowing = user?.following?.includes(profile?.id);

  useEffect(() => {
    fetchProfile();
    if (!userId || parseInt(userId) !== user?.id) {
      fetchUserPosts(userId || user?.id);
    }
    if (isOwnProfile) {
      fetchSavedPosts();
    }
  }, [userId, user?.following]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await usersAPI.getUserProfile(api, userId || user?.id);
      setProfile(response.data);
    } catch (error) {
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const fetchUserPosts = async (id) => {
    try {
      const response = await postsAPI.getPostsByUserId(api, id || user?.id);
      setPosts(response.data);
    } catch (error) {
      console.error('Failed to load posts');
    }
  };

  const fetchSavedPosts = async () => {
    try {
      const response = await usersAPI.getSavedPosts(api, user.id);
      setSavedPosts(response.data);
    } catch (error) {
      console.error('Failed to load saved posts');
    }
  };

  const handleFollowClick = async () => {
    try {
      if (isFollowing) {
        await unfollowUser(profile.id);
        toast.success('Unfollowed');
      } else {
        await followUser(profile.id);
        toast.success('Followed');
      }
      fetchProfile(); // To update profile's followers list count
    } catch (error) {
      toast.error('Failed to update follow status');
    }
  };

  const handleMessageClick = async () => {
    if (!profile) return;
    try {
      setLoading(true);
      await messagesAPI.createChat(api, user.id, profile.id);
      navigate('/messages');
    } catch (error) {
      toast.error('Failed to create or open chat');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className={`min-h-screen transition-colors ${isDark ? 'bg-black text-white' : 'bg-white text-black'}`}>
        <Navbar />
        <div className="flex items-center justify-center h-[calc(100vh-64px)]">
          <p className={isDark ? 'text-gray-400' : 'text-gray-600'}>Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen transition-colors ${isDark ? 'bg-black text-white' : 'bg-white text-black'}`}>
      <Navbar />
      
      <div className="flex">
        <Sidebar />

        <main className="flex-1 max-w-4xl mx-auto px-4 py-8">
          {profile && (
            <>
              {/* Profile Header */}
              <div className="mb-8">
                <div className="flex gap-8 mb-8">
                  {/* Avatar */}
                  <div>
                    <img
                      src={profile.profileImage || 'https://via.placeholder.com/150'}
                      alt={profile.firstName}
                      className="w-40 h-40 rounded-full object-cover border-4 border-pink-500"
                    />
                  </div>

                  {/* Info */}
                  <div className="flex-1">
                    <div className="flex items-center gap-4 mb-4">
                      <h1 className="text-3xl font-bold">{profile.firstName} {profile.lastName}</h1>
                      {isOwnProfile ? (
                        <button
                          onClick={() => setShowEditModal(true)}
                          className={`px-8 py-2 rounded-lg font-semibold transition ${isDark ? 'bg-gray-900 hover:bg-gray-800' : 'bg-gray-200 hover:bg-gray-300'}`}
                        >
                          Edit Profile
                        </button>
                      ) : (
                        <div className="flex gap-2">
                          <button
                            onClick={handleFollowClick}
                            className={`px-8 py-2 rounded-lg font-semibold transition ${
                              isFollowing
                                ? isDark ? 'bg-gray-900 hover:bg-gray-800' : 'bg-gray-200 hover:bg-gray-300'
                                : 'bg-pink-500 hover:bg-pink-600 text-white'
                            }`}
                          >
                            {isFollowing ? 'Following' : 'Follow'}
                          </button>
                          <button
                            onClick={handleMessageClick}
                            className={`px-8 py-2 rounded-lg font-semibold transition ${isDark ? 'bg-gray-900 hover:bg-gray-800' : 'bg-gray-200 hover:bg-gray-300'}`}
                          >
                            Message
                          </button>
                        </div>
                      )}
                      <button className={`p-2 rounded-lg hover:${isDark ? 'bg-gray-900' : 'bg-gray-100'} transition`}>
                        <MoreVertical className="w-6 h-6" />
                      </button>
                    </div>

                    {/* Stats */}
                    <div className="flex gap-8 mb-4">
                      <div className="text-center md:text-left">
                        <p className="font-bold text-xl">{posts.length}</p>
                        <p className={isDark ? 'text-gray-400' : 'text-gray-600'}>posts</p>
                      </div>
                      <div 
                        className="text-center md:text-left cursor-pointer hover:opacity-75 transition"
                        onClick={() => setShowFollowers(true)}
                      >
                        <p className="font-bold text-xl">{profile.followers?.length || 0}</p>
                        <p className={isDark ? 'text-gray-400' : 'text-gray-600'}>followers</p>
                      </div>
                      <div 
                        className="text-center md:text-left cursor-pointer hover:opacity-75 transition"
                        onClick={() => setShowFollowing(true)}
                      >
                        <p className="font-bold text-xl">{profile.following?.length || 0}</p>
                        <p className={isDark ? 'text-gray-400' : 'text-gray-600'}>following</p>
                      </div>
                    </div>

                    {/* Bio */}
                    <div>
                      <p className="font-bold mb-1">{profile.firstName} {profile.lastName}</p>
                      {profile.bio && (
                        <p className={`mb-2 whitespace-pre-wrap ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                          {profile.bio}
                        </p>
                      )}
                      <p className="text-sm font-semibold text-blue-500 mb-1">{profile.email}</p>
                      <p className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-600'}`}>Joined Instagram clone</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Tabs */}
              <div className={`border-b ${isDark ? 'border-gray-800' : 'border-gray-200'} mb-8 flex gap-8`}>
                <button
                  onClick={() => setTab('posts')}
                  className={`px-4 py-4 font-semibold border-b-2 transition flex items-center gap-2 ${
                    tab === 'posts'
                      ? 'border-pink-500 text-pink-500'
                      : 'border-transparent text-gray-500'
                  }`}
                >
                  <Grid3x3 className="w-5 h-5" />
                  Posts
                </button>
                <button
                  onClick={() => setTab('reshared')}
                  className={`px-4 py-4 font-semibold border-b-2 transition flex items-center gap-2 ${
                    tab === 'reshared'
                      ? 'border-pink-500 text-pink-500'
                      : 'border-transparent text-gray-500'
                  }`}
                >
                  <Repeat2 className="w-5 h-5" />
                  Reshared
                </button>
                {isOwnProfile && (
                  <button
                    onClick={() => setTab('saved')}
                    className={`px-4 py-4 font-semibold border-b-2 transition flex items-center gap-2 ${
                      tab === 'saved'
                        ? 'border-pink-500 text-pink-500'
                        : 'border-transparent text-gray-500'
                    }`}
                  >
                    <Bookmark className="w-5 h-5" />
                    Saved
                  </button>
                )}
              </div>

              {/* Posts Grid */}
              {tab === 'posts' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {posts.length === 0 ? (
                    <p className={`text-center col-span-full ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                      No posts yet
                    </p>
                  ) : (
                    posts.map((post) => (
                      <div
                        key={post.id}
                        className="group relative overflow-hidden rounded-lg cursor-pointer aspect-square"
                        onClick={() => setSelectedPost(post)}
                      >
                        {post.video ? (
                          <div className="w-full h-full bg-black relative">
                            <video
                              src={post.video}
                              className="w-full h-full object-cover group-hover:scale-110 transition"
                              muted
                              loop
                              autoPlay
                              playsInline
                            />
                            <div className="absolute top-2 right-2 bg-black/60 p-1 rounded">
                              <Film className="w-4 h-4 text-white" />
                            </div>
                          </div>
                        ) : (
                          <img
                            src={post.image}
                            alt="Post"
                            className="w-full h-full object-cover group-hover:scale-110 transition bg-black"
                          />
                        )}
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition flex items-center justify-center gap-8 opacity-0 group-hover:opacity-100">
                          <div className="text-white text-center">
                            <Heart className="w-6 h-6 mx-auto mb-2" />
                            <span className="font-semibold">{post.liked?.length || 0}</span>
                          </div>
                          <div className="text-white text-center">
                            <MessageCircle className="w-6 h-6 mx-auto mb-2" />
                            <span className="font-semibold">{post.comments?.length || 0}</span>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              ) : tab === 'reshared' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {posts.filter(p => p.reelId != null).length === 0 ? (
                    <p className={`text-center col-span-full ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                      No reshared reels yet
                    </p>
                  ) : (
                    posts.filter(p => p.reelId != null).map((post) => (
                      <div
                        key={post.id}
                        className="group relative overflow-hidden rounded-lg cursor-pointer aspect-square"
                        onClick={() => setSelectedPost(post)}
                      >
                        {post.video ? (
                          <div className="w-full h-full bg-black relative">
                            <video
                              src={post.video}
                              className="w-full h-full object-cover group-hover:scale-110 transition"
                              muted
                              loop
                              autoPlay
                              playsInline
                            />
                            <div className="absolute top-2 right-2 bg-black/60 p-1 rounded">
                              <Repeat2 className="w-4 h-4 text-white" />
                            </div>
                          </div>
                        ) : (
                          <img
                            src={post.image}
                            alt="Reshared Post"
                            className="w-full h-full object-cover group-hover:scale-110 transition bg-black"
                          />
                        )}
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition flex items-center justify-center gap-8 opacity-0 group-hover:opacity-100">
                          <div className="text-white text-center">
                            <Heart className="w-6 h-6 mx-auto mb-2" />
                            <span className="font-semibold">{post.liked?.length || 0}</span>
                          </div>
                          <div className="text-white text-center">
                            <MessageCircle className="w-6 h-6 mx-auto mb-2" />
                            <span className="font-semibold">{post.comments?.length || 0}</span>
                          </div>
                          {isOwnProfile && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                if (window.confirm("Unreshare this reel?")) {
                                   postsAPI.deletePost(api, post.id, user.id).then(() => {
                                      toast.success("Unreshared");
                                      fetchUserPosts(userId || user?.id);
                                   });
                                }
                              }}
                              className="text-white text-center hover:text-red-500 transition"
                            >
                              <Trash2 className="w-6 h-6 mx-auto mb-2" />
                              <span className="text-xs">Unreshare</span>
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {savedPosts.length === 0 ? (
                    <p className={`text-center col-span-full ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                      No saved posts yet
                    </p>
                  ) : (
                    savedPosts.map((post) => (
                      <div
                        key={post.id}
                        className="group relative overflow-hidden rounded-lg cursor-pointer aspect-square"
                        onClick={() => setSelectedPost(post)}
                      >
                        {post.video ? (
                          <div className="w-full h-full bg-black relative">
                            <video
                              src={post.video}
                              className="w-full h-full object-cover group-hover:scale-110 transition"
                              muted
                              loop
                              autoPlay
                              playsInline
                            />
                            <div className="absolute top-2 right-2 bg-black/60 p-1 rounded">
                              <Film className="w-4 h-4 text-white" />
                            </div>
                          </div>
                        ) : (
                          <img
                            src={post.image}
                            alt="Saved Post"
                            className="w-full h-full object-cover group-hover:scale-110 transition bg-black"
                          />
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* Edit Profile Modal */}
      {showEditModal && (
        <EditProfileModal
          isOpen={showEditModal}
          profile={profile}
          onClose={() => setShowEditModal(false)}
          onSave={() => {
            setShowEditModal(false);
            fetchProfile();
          }}
        />
      )}

      {/* View Post Modal */}
      {selectedPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur p-4" onClick={() => setSelectedPost(null)}>
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-lg" onClick={e => e.stopPropagation()}>
            <PostCard
              post={selectedPost}
              currentUserId={user?.id}
              onLike={() => {
                 fetchUserPosts(userId || user?.id);
                 setSelectedPost({...selectedPost, liked: [...selectedPost.liked]}); // Just a simple trigger, better to fully reload
              }}
              onSave={() => {}}
              onDelete={async () => {
                try {
                  await postsAPI.deletePost(api, selectedPost.id, user.id);
                  toast.success('Post deleted');
                  setSelectedPost(null);
                  fetchUserPosts(userId || user?.id);
                } catch(e) { toast.error("Failed to delete post"); }
              }}
            />
          </div>
        </div>
      )}

      {/* Followers Modal */}
      <UserListModal 
        isOpen={showFollowers}
        userIds={profile?.followers || []}
        title="Followers"
        onClose={() => setShowFollowers(false)}
      />

      {/* Following Modal */}
      <UserListModal 
        isOpen={showFollowing}
        userIds={profile?.following || []}
        title="Following"
        onClose={() => setShowFollowing(false)}
      />
    </div>
  );
}
