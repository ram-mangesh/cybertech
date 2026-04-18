import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { usersAPI } from '../services/api';
import toast from 'react-hot-toast';
import { useTheme } from '../context/ThemeContext';
import { Heart, MessageCircle, Share2, Bookmark, MoreVertical, Trash2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import CommentSection from './CommentSection';
import UserListModal from './UserListModal';
import ShareModal from './ShareModal';

export default function PostCard({ post, currentUserId, onLike, onSave, onDelete }) {
  const { isDark } = useTheme();
  const { api, user, followUser, unfollowUser } = useAuth();
  const navigate = useNavigate();
  const [showComments, setShowComments] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [isSaved, setIsSaved] = useState(user?.savedPost?.some(p => p.id === post.id));
  const [loading, setLoading] = useState(false);
  const [showLikers, setShowLikers] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);

  const isLiked = post.liked?.some((u) => u.id === currentUserId);
  const isOwner = post.user?.id === currentUserId;
  const isFollowingOwner = user?.following?.includes(post.user?.id);

  const handleFollow = async () => {
    try {
      setLoading(true);
      if (isFollowingOwner) {
        await unfollowUser(post.user.id);
        toast.success('Unfollowed ' + post.user.firstName);
      } else {
        await followUser(post.user.id);
        toast.success('Followed ' + post.user.firstName);
      }
    } catch (e) {
      toast.error('Operation failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
    setIsSaved(!isSaved);
    onSave();
  };

  return (
    <div className={`rounded-lg border ${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}>
      {/* Post Header */}
      <div className="p-4 flex items-center justify-between border-b border-gray-800">
        <div className="flex items-center gap-3">
          <img
            src={post.user?.profileImage || 'https://via.placeholder.com/48'}
            alt={post.user?.firstName}
            onClick={() => navigate(`/profile/${post.user?.id}`)}
            className="w-10 h-10 rounded-full object-cover cursor-pointer hover:opacity-80"
          />
          <div>
            <div className="flex items-center gap-2">
               <p 
                 onClick={() => navigate(`/profile/${post.user?.id}`)}
                 className="font-semibold cursor-pointer hover:underline"
               >
                 {post.user?.firstName} {post.user?.lastName}
               </p>
               {!isOwner && !isFollowingOwner && (
                 <>
                   <span className="text-gray-400 text-xs">•</span>
                   <button 
                     disabled={loading}
                     onClick={handleFollow}
                     className="text-pink-500 text-sm font-bold hover:text-pink-600 disabled:opacity-50"
                   >
                     Follow
                   </button>
                 </>
               )}
            </div>
            <p className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-600'}`}>
              {post.createdAt ? formatDistanceToNow(new Date(post.createdAt), { addSuffix: true }) : 'recently'}
            </p>
          </div>
        </div>

        {/* More Menu */}
        <div className="relative">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className={`p-2 rounded hover:${isDark ? 'bg-gray-800' : 'bg-gray-100'} transition`}
          >
            <MoreVertical className="w-4 h-4" />
          </button>

          {showMenu && (
            <div className={`absolute right-0 mt-2 w-40 rounded-lg shadow-lg z-10 ${isDark ? 'bg-gray-800' : 'bg-white'}`}>
              {isOwner && (
                <>
                  <button
                    onClick={() => {
                      onDelete();
                      setShowMenu(false);
                    }}
                    className={`w-full text-left px-4 py-2 flex items-center gap-2 hover:${isDark ? 'bg-gray-700' : 'bg-gray-100'} transition`}
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                    Delete
                  </button>
                </>
              )}
              <button
                className={`w-full text-left px-4 py-2 hover:${isDark ? 'bg-gray-700' : 'bg-gray-100'} transition`}
              >
                Report
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Post Image/Video */}
      {post.image && (
        <div className="aspect-square overflow-hidden bg-gray-950">
          <img
            src={post.image}
            alt="Post"
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {post.video && (
        <div className="aspect-square overflow-hidden bg-gray-950">
          <video
            src={post.video}
            className="w-full h-full object-cover"
            controls
          />
        </div>
      )}

      {/* Post Actions */}
      <div className="p-4 space-y-4">
        {/* Action Buttons */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={onLike}
              className="p-2 rounded hover:bg-gray-800 transition group"
            >
              <Heart
                className={`w-6 h-6 transition ${isLiked ? 'fill-red-500 text-red-500' : 'group-hover:text-red-500'}`}
              />
            </button>
            <button
              onClick={() => setShowComments(!showComments)}
              className="p-2 rounded hover:bg-gray-800 transition"
            >
              <MessageCircle className="w-6 h-6" />
            </button>
            <button 
              onClick={() => setShowShareModal(true)}
              className="p-2 rounded hover:bg-gray-800 transition"
            >
              <Share2 className="w-6 h-6" />
            </button>
          </div>
          <button
            onClick={handleSave}
            className="p-2 rounded hover:bg-gray-800 transition"
          >
            <Bookmark
              className={`w-6 h-6 ${isSaved ? 'fill-current' : ''}`}
            />
          </button>
        </div>

        {/* Likes Count */}
        <div 
          className="font-semibold cursor-pointer hover:underline inline-block"
          onClick={() => setShowLikers(true)}
        >
          {post.liked?.length || 0} {post.liked?.length === 1 ? 'like' : 'likes'}
        </div>

        {/* Caption */}
        {post.caption && (
          <div>
            <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-800'}`}>
              <span className="font-semibold">{post.user?.firstName}</span> {post.caption}
            </p>
          </div>
        )}

        {/* Comments Count */}
        <button
          onClick={() => setShowComments(!showComments)}
          className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'} hover:underline`}
        >
          View {post.comments?.length || 0} comments
        </button>
      </div>

      {showComments && (
        <CommentSection
          postId={post.id}
          comments={post.comments || []}
          currentUserId={currentUserId}
          postOwnerId={post.user?.id}
        />
      )}

      {/* Likers Modal */}
      <UserListModal
        isOpen={showLikers}
        title="Likes"
        onClose={() => setShowLikers(false)}
        users={post.liked || []}
      />

      {/* Share Modal */}
      <ShareModal
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        post={post}
      />
    </div>
  );
}
