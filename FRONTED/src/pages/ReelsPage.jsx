import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { reelsAPI, usersAPI, messagesAPI, commentsAPI, postsAPI } from '../services/api';
import toast from 'react-hot-toast';
import {
  Heart, MessageCircle, Share2, X, Send, Repeat2,
  ChevronUp, ChevronDown, Trash2, UserPlus, UserCheck,
  Volume2, VolumeX, Play, Pause
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import UserListModal from '../components/UserListModal';

/* ─────────────────────────────────────────────
   Helper: check if current user is following someone
   user.following can be array of IDs or array of objects
───────────────────────────────────────────── */
const isFollowing = (user, targetId) => {
  if (!user?.following || !targetId) return false;
  return user.following.some(f =>
    typeof f === 'object' ? f.id === targetId : f === targetId
  );
};

/* ─────────────────────────────────────────────
   Single Reel Card (full-screen snap item)
───────────────────────────────────────────── */
function ReelCard({ reel, isActive, user, onFollow, followLoading,
  onLike, onComment, onShare, onReshare, onUnreshare, onShowLikers }) {
  const videoRef = useRef(null);
  const [muted, setMuted] = useState(true);
  const [paused, setPaused] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [localComments, setLocalComments] = useState(reel.comments || []);
  const { api } = useAuth();

  // Play / pause when active changes
  useEffect(() => {
    if (!videoRef.current) return;
    if (isActive) {
      videoRef.current.play().catch(() => {});
      setPaused(false);
    } else {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  }, [isActive]);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (paused) {
      videoRef.current.play();
      setPaused(false);
    } else {
      videoRef.current.pause();
      setPaused(true);
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    try {
      await reelsAPI.commentOnReel(api, reel.id, user.id, commentText);
      setLocalComments(prev => [...prev, {
        id: Date.now(),
        content: commentText,
        user: { firstName: user.firstName, profileImage: user.profileImage, id: user.id }
      }]);
      setCommentText('');
      toast.success('Comment added!');
    } catch {
      toast.error('Failed to comment');
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await commentsAPI.deleteComment(api, commentId, user.id);
      setLocalComments(prev => prev.filter(c => c.id !== commentId));
      toast.success('Deleted');
    } catch {
      toast.error('Failed to delete');
    }
  };

  const liked = reel.liked?.some(u => (typeof u === 'object' ? u.id : u) === user?.id);
  const following = isFollowing(user, reel.user?.id);
  const isOwner = reel.user?.id === user?.id;

  return (
    <div className="relative w-full h-full bg-black flex items-center justify-center snap-start snap-always overflow-hidden">

      {/* ── Video ── */}
      <video
        ref={videoRef}
        src={reel.video}
        loop
        muted={muted}
        playsInline
        className="w-full h-full object-cover"
        onClick={togglePlay}
      />

      {/* ── Play/Pause Overlay ── */}
      {paused && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="bg-black/40 rounded-full p-5">
            <Play className="w-12 h-12 text-white fill-white" />
          </div>
        </div>
      )}

      {/* ── Bottom Gradient ── */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />

      {/* ── Bottom Left: User Info + Caption ── */}
      <div className="absolute bottom-4 left-3 right-16 z-10 space-y-2">
        <div className="flex items-center gap-2">
          <img
            src={reel.user?.profileImage || 'https://via.placeholder.com/36'}
            className="w-9 h-9 rounded-full border-2 border-white object-cover cursor-pointer"
            alt="avatar"
          />
          <div>
            <p className="text-white font-bold text-sm leading-tight">
              {reel.user?.firstName} {reel.user?.lastName}
            </p>
            <p className="text-white/60 text-xs">@{reel.user?.email?.split('@')[0]}</p>
          </div>
          {/* Follow / Unfollow button */}
          {!isOwner && (
            <button
              onClick={() => onFollow(reel.user?.id)}
              disabled={followLoading}
              className={`ml-2 px-3 py-0.5 rounded-full text-xs font-bold border transition-all ${
                following
                  ? 'border-white text-white bg-white/20 hover:bg-red-500/30 hover:border-red-400 hover:text-red-300'
                  : 'border-pink-400 text-pink-400 hover:bg-pink-500 hover:text-white'
              }`}
            >
              {followLoading ? '...' : following ? 'Following' : '+ Follow'}
            </button>
          )}
        </div>
        {reel.title && (
          <p className="text-white text-sm line-clamp-2 drop-shadow">{reel.title}</p>
        )}
      </div>

      {/* ── Right Side Action Buttons ── */}
      <div className="absolute right-3 bottom-6 z-10 flex flex-col items-center gap-5">

        {/* Like */}
        <button
          onClick={() => onLike(reel.id)}
          className="flex flex-col items-center gap-1 active:scale-90 transition-transform"
        >
          <Heart
            className={`w-7 h-7 drop-shadow ${liked ? 'text-red-500 fill-red-500' : 'text-white'}`}
          />
          <span
            className="text-white text-xs font-bold cursor-pointer"
            onClick={(e) => { e.stopPropagation(); onShowLikers(reel.liked || []); }}
          >
            {reel.liked?.length || 0}
          </span>
        </button>

        {/* Comment */}
        <button
          onClick={() => setShowComments(true)}
          className="flex flex-col items-center gap-1 active:scale-90 transition-transform"
        >
          <MessageCircle className="w-7 h-7 text-white drop-shadow" />
          <span className="text-white text-xs font-bold">{localComments.length}</span>
        </button>

        {/* Reshare / Unreshare (Repost to Feed) */}
        <button
          onClick={() => reel.resharedBy?.some(u => u.id === user.id) ? onUnreshare(reel) : onReshare(reel)}
          className="flex flex-col items-center gap-1 active:scale-90 transition-transform"
        >
          <Repeat2 className={`w-7 h-7 drop-shadow transition ${reel.resharedBy?.some(u => u.id === user.id) ? 'text-green-500' : 'text-white'}`} />
          <span className="text-white text-xs font-bold">{reel.reshareCount || 0}</span>
        </button>

        {/* Share DM */}
        <button
          onClick={() => onShare(reel)}
          className="flex flex-col items-center gap-1 active:scale-90 transition-transform"
        >
          <Send className="w-7 h-7 text-white drop-shadow" />
          <span className="text-white text-xs font-bold">Share</span>
        </button>

        {/* Mute / Unmute */}
        <button
          onClick={() => setMuted(m => !m)}
          className="active:scale-90 transition-transform"
        >
          {muted
            ? <VolumeX className="w-6 h-6 text-white drop-shadow" />
            : <Volume2 className="w-6 h-6 text-white drop-shadow" />
          }
        </button>
      </div>

      {/* ── Comments Overlay ── */}
      {showComments && (
        <div
          className="absolute inset-0 z-20 flex flex-col justify-end"
          onClick={(e) => { if (e.target === e.currentTarget) setShowComments(false); }}
        >
          <div className="bg-zinc-900 rounded-t-2xl max-h-[70%] flex flex-col animate-in slide-in-from-bottom duration-200">
            <div className="flex items-center justify-between p-4 border-b border-white/10">
              <h3 className="text-white font-bold text-base">Comments</h3>
              <button onClick={() => setShowComments(false)}>
                <X className="w-5 h-5 text-white" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {localComments.length === 0 ? (
                <p className="text-gray-500 text-center py-8 text-sm">No comments yet. Be the first!</p>
              ) : (
                localComments.map((c, i) => (
                  <div key={c.id || i} className="flex gap-3 group">
                    <img
                      src={c.user?.profileImage || 'https://via.placeholder.com/32'}
                      className="w-8 h-8 rounded-full object-cover flex-shrink-0"
                      alt=""
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-white text-sm font-semibold truncate">{c.user?.firstName}</p>
                        {(c.user?.id === user?.id || reel.user?.id === user?.id) && (
                          <button
                            onClick={() => handleDeleteComment(c.id)}
                            className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-500/10 rounded transition"
                          >
                            <Trash2 className="w-3.5 h-3.5 text-red-400" />
                          </button>
                        )}
                      </div>
                      <p className="text-white/80 text-sm">{c.content}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
            <form onSubmit={handleCommentSubmit} className="p-4 border-t border-white/10 flex gap-2">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Add a comment..."
                className="flex-1 bg-white/10 border border-white/20 text-white placeholder-white/40 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-pink-500"
              />
              <button
                type="submit"
                disabled={!commentText.trim()}
                className="text-pink-400 font-bold text-sm disabled:opacity-40 hover:text-pink-300 transition"
              >
                Post
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────
   Main Page
───────────────────────────────────────────── */
export default function ReelsPage() {
  const { api, user, followUser, unfollowUser, setUser } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();

  const [reels, setReels] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [followLoading, setFollowLoading] = useState(false);

  // Share-to-DM modal
  const [showShareModal, setShowShareModal] = useState(false);
  const [shareTarget, setShareTarget] = useState(null); // reel being shared
  const [dmUsers, setDmUsers] = useState([]);
  const [shareLoading, setShareLoading] = useState(false);

  // Reshare confirmation modal
  const [showReshareModal, setShowReshareModal] = useState(false);
  const [reshareTarget, setReshareTarget] = useState(null);
  const [reshareLoading, setReshareLoading] = useState(false);

  // Likers modal
  const [showLikers, setShowLikers] = useState(false);
  const [likersList, setLikersList] = useState([]);

  const containerRef = useRef(null);

  useEffect(() => { fetchReels(); }, []);

  // Intersection Observer to track which reel is visible
  useEffect(() => {
    if (!containerRef.current) return;
    const children = containerRef.current.children;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const idx = parseInt(entry.target.dataset.index);
            setCurrentIndex(idx);
          }
        });
      },
      { root: containerRef.current, threshold: 0.6 }
    );
    Array.from(children).forEach(child => observer.observe(child));
    return () => observer.disconnect();
  }, [reels]);

  const fetchReels = async () => {
    try {
      setLoading(true);
      const response = await reelsAPI.getAllReels(api);
      setReels(response.data.content || response.data || []);
    } catch {
      toast.error('Failed to load reels');
    } finally {
      setLoading(false);
    }
  };

  /* ── Like ── */
  const handleLike = async (reelId) => {
    try {
      await reelsAPI.likeReel(api, reelId, user.id);
      setReels(prev => prev.map(r => {
        if (r.id !== reelId) return r;
        const alreadyLiked = r.liked?.some(u => (typeof u === 'object' ? u.id : u) === user.id);
        return {
          ...r,
          liked: alreadyLiked
            ? r.liked.filter(u => (typeof u === 'object' ? u.id : u) !== user.id)
            : [...(r.liked || []), { id: user.id, firstName: user.firstName }]
        };
      }));
    } catch {
      toast.error('Failed to like');
    }
  };

  /* ── Follow / Unfollow ── */
  const handleFollow = async (targetId) => {
    if (!targetId) return;
    try {
      setFollowLoading(true);
      if (isFollowing(user, targetId)) {
        const updated = await unfollowUser(targetId);
        if (updated) setUser(updated);
        toast.success('Unfollowed');
      } else {
        const updated = await followUser(targetId);
        if (updated) setUser(updated);
        toast.success('Now following!');
      }
    } catch {
      toast.error('Follow action failed');
    } finally {
      setFollowLoading(false);
    }
  };

  /* ── Open Share to DM Modal ── */
  const handleOpenShare = async (reel) => {
    setShareTarget(reel);
    setShowShareModal(true);
    try {
      const response = await usersAPI.getAllUsers(api);
      const friends = (response.data.content || response.data || []).filter(u =>
        u.id !== user.id &&
        (isFollowing(user, u.id) || isFollowing({ following: u.followers }, user.id))
      );
      setDmUsers(friends.length > 0 ? friends : (response.data.content || response.data || []).filter(u => u.id !== user.id));
    } catch {
      toast.error('Failed to load users');
    }
  };

  const handleSendDM = async (recipientId) => {
    if (!shareTarget) return;
    try {
      setShareLoading(true);
      await messagesAPI.shareReel(api, user.id, recipientId, shareTarget.id);
      toast.success('Reel sent!');
      setShowShareModal(false);
    } catch {
      toast.error('Failed to send');
    } finally {
      setShareLoading(false);
    }
  };

  /* ── Reshare (Repost reel as a post to your feed) ── */
  const handleOpenReshare = (reel) => {
    setReshareTarget(reel);
    setShowReshareModal(true);
  };

  const handleReshare = async () => {
    if (!reshareTarget) return;
    try {
      setReshareLoading(true);
      // Create a repost: share reel URL / video as a new post
      const formData = new FormData();
      formData.append('userId', user.id);
      formData.append('reelId', reshareTarget.id);
      formData.append('caption', `[Reshared reel]: "${reshareTarget.title || ''}" by @${reshareTarget.user?.email?.split('@')[0] || 'user'}`);
      // If it's a URL string (not a File), we pass it directly
      if (reshareTarget.video && typeof reshareTarget.video === 'string') {
        formData.append('video', reshareTarget.video);
        // Also add it as image for backward compatibility in some components
        formData.append('image', reshareTarget.video);
      }
      await postsAPI.createPost(api, formData);
      const res = await reelsAPI.reshareReel(api, reshareTarget.id, user.id); // Add tracking to original reel
      setReels(prev => prev.map(r => 
        r.id === reshareTarget.id ? res.data : r
      ));
      toast.success('Reshared to your feed! 🔁');
      setShowReshareModal(false);
    } catch (error) {
      const errMsg = error.response?.data?.message || error.message || 'Reshare failed';
      toast.error(errMsg);
      console.error('Reshare error details:', error.response?.data || error);
    } finally {
      setReshareLoading(false);
    }
  };

  const handleUnreshare = async (reel) => {
    if (!window.confirm("Remove this reel from your feed?")) return;
    try {
      // 1. Find the reshared post in user's profile to delete it
      const userPostsRes = await postsAPI.getPostsByUserId(api, user.id);
      const resharedPost = userPostsRes.data?.find(p => p.reelId === reel.id);
      
      if (resharedPost) {
        await postsAPI.deletePost(api, resharedPost.id, user.id);
      }
      
      // 2. Call backend to decrement reshareCount and remove from resharedBy
      const res = await reelsAPI.unreshareReel(api, reel.id, user.id);
      
      // 3. Update local state
      setReels(prev => prev.map(r => 
        r.id === reel.id ? res.data : r
      ));
      
      toast.success('Removed reshared reel from feed');
    } catch (error) {
       console.error("Unreshare failed", error);
       toast.error("Failed to unreshare");
    }
  };

  /* ── Navigation ── */
  const scrollTo = (dir) => {
    if (!containerRef.current) return;
    const h = containerRef.current.clientHeight;
    containerRef.current.scrollBy({ top: dir === 'down' ? h : -h, behavior: 'smooth' });
  };

  if (loading) return (
    <div className={`min-h-screen ${isDark ? 'bg-black' : 'bg-white'}`}>
      <Navbar />
      <div className="flex items-center justify-center h-[calc(100vh-64px)]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-pink-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-400 text-sm">Loading reels...</p>
        </div>
      </div>
    </div>
  );

  if (reels.length === 0) return (
    <div className={`min-h-screen transition-colors ${isDark ? 'bg-black text-white' : 'bg-gray-50 text-gray-900'}`}>
      <Navbar />
      <div className="flex items-center justify-center h-[calc(100vh-64px)]">
        <p className="text-gray-400">No reels available yet.</p>
      </div>
    </div>
  );

  return (
    <div className={`min-h-screen transition-colors ${isDark ? 'bg-black' : 'bg-gray-50'}`}>
      <Navbar />
      <div className="flex">
        <Sidebar />

        {/* ── Reels Feed Container ── */}
        <main className={`flex-1 flex justify-center items-start ${isDark ? 'bg-black' : 'bg-gray-50'}`}>
          <div className="relative w-full max-w-sm md:max-w-[400px]"
               style={{ height: 'calc(100vh - 64px)' }}>

            {/* Scroll Container */}
            <div
              ref={containerRef}
              className="w-full h-full overflow-y-scroll snap-y snap-mandatory scrollbar-hide"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              {reels.map((reel, idx) => (
                <div
                  key={reel.id || idx}
                  data-index={idx}
                  className="w-full snap-start snap-always"
                  style={{ height: 'calc(100vh - 64px)', flexShrink: 0 }}
                >
                  <ReelCard
                    reel={reel}
                    isActive={idx === currentIndex}
                    user={user}
                    onFollow={handleFollow}
                    followLoading={followLoading}
                    onLike={handleLike}
                    onComment={() => {}}
                    onShare={handleShareClick}
                    onReshare={handleOpenReshare}
                    onUnreshare={handleUnreshare}
                    onShowLikers={(likers) => { setLikersList(likers); setShowLikers(true); }}
                  />
                </div>
              ))}
            </div>

            {/* Up / Down Navigation Arrows */}
            <div className="absolute right-[-52px] top-1/2 -translate-y-1/2 hidden md:flex flex-col gap-3 z-20">
              <button
                onClick={() => scrollTo('up')}
                disabled={currentIndex === 0}
                className="p-2 bg-white/10 hover:bg-white/20 rounded-full text-white disabled:opacity-30 transition"
              >
                <ChevronUp className="w-6 h-6" />
              </button>
              <button
                onClick={() => scrollTo('down')}
                disabled={currentIndex === reels.length - 1}
                className="p-2 bg-white/10 hover:bg-white/20 rounded-full text-white disabled:opacity-30 transition"
              >
                <ChevronDown className="w-6 h-6" />
              </button>
            </div>

            {/* Reel Counter dots */}
            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex flex-col gap-1.5 md:hidden z-20">
              {reels.slice(Math.max(0, currentIndex - 2), currentIndex + 3).map((_, i) => {
                const realIdx = Math.max(0, currentIndex - 2) + i;
                return (
                  <div
                    key={realIdx}
                    className={`rounded-full transition-all ${
                      realIdx === currentIndex ? 'w-1.5 h-5 bg-white' : 'w-1.5 h-1.5 bg-white/40'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </main>
      </div>

      {/* ───── Share to DM Modal ───── */}
      {showShareModal && (
        <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/70 backdrop-blur-sm p-0 md:p-4">
          <div className={`w-full md:max-w-md rounded-t-2xl md:rounded-2xl overflow-hidden shadow-2xl
            ${isDark ? 'bg-zinc-900 border border-white/10' : 'bg-white'}`}>
            <div className="p-4 border-b border-white/10 flex items-center justify-between">
              <h3 className={`font-bold text-lg ${isDark ? 'text-white' : 'text-gray-900'}`}>
                <Send className="w-5 h-5 inline mr-2 text-pink-400" />
                Share to friends
              </h3>
              <button onClick={() => setShowShareModal(false)}>
                <X className={`w-5 h-5 ${isDark ? 'text-gray-400 hover:text-white' : 'text-gray-600'}`} />
              </button>
            </div>
            <div className="p-4 max-h-80 overflow-y-auto space-y-2 custom-scrollbar">
              {dmUsers.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No users to share with</p>
              ) : (
                dmUsers.map(friend => (
                  <div key={friend.id} className={`flex items-center justify-between p-3 rounded-xl transition
                    ${isDark ? 'hover:bg-white/5' : 'hover:bg-gray-100'}`}>
                    <div className="flex items-center gap-3">
                      <img src={friend.profileImage || 'https://via.placeholder.com/40'}
                        className="w-10 h-10 rounded-full object-cover" alt="" />
                      <div>
                        <p className={`font-semibold text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>
                          {friend.firstName} {friend.lastName}
                        </p>
                        <p className="text-xs text-gray-500">@{friend.email?.split('@')[0]}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleSendDM(friend.id)}
                      disabled={shareLoading}
                      className="px-4 py-1.5 bg-pink-500 hover:bg-pink-600 text-white rounded-lg text-sm font-semibold transition disabled:opacity-50"
                    >
                      Send
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ───── Reshare Confirmation Modal ───── */}
      {showReshareModal && reshareTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className={`w-full max-w-sm rounded-2xl overflow-hidden shadow-2xl p-6 text-center
            ${isDark ? 'bg-zinc-900 border border-white/10' : 'bg-white'}`}>
            <div className="w-14 h-14 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Repeat2 className="w-7 h-7 text-green-400" />
            </div>
            <h3 className={`font-bold text-lg mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
              Reshare this Reel?
            </h3>
            <p className={`text-sm mb-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              This will post a reshare of
            </p>
            <p className={`font-semibold text-sm mb-4 ${isDark ? 'text-white' : 'text-gray-800'}`}>
              "{reshareTarget.title || 'this reel'}"
            </p>
            <p className="text-xs text-gray-500 mb-6">
              by @{reshareTarget.user?.email?.split('@')[0]} — to your feed as a post.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowReshareModal(false)}
                className={`flex-1 py-2.5 rounded-xl font-semibold text-sm transition
                  ${isDark ? 'bg-white/10 text-white hover:bg-white/20' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
              >
                Cancel
              </button>
              <button
                onClick={handleReshare}
                disabled={reshareLoading}
                className="flex-1 py-2.5 rounded-xl font-semibold text-sm bg-green-500 hover:bg-green-600 text-white transition disabled:opacity-50"
              >
                {reshareLoading ? 'Posting...' : '🔁 Reshare'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ───── Likers Modal ───── */}
      <UserListModal
        isOpen={showLikers}
        title="Liked by"
        onClose={() => setShowLikers(false)}
        users={likersList}
      />
    </div>
  );
}
