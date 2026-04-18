import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { commentsAPI } from '../services/api';
import toast from 'react-hot-toast';
import { Heart, Trash2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export default function CommentSection({ postId, comments, currentUserId, postOwnerId }) {
  const { isDark } = useTheme();
  const { user, api } = useAuth();
  const [commentText, setCommentText] = useState('');
  const [commentsList, setCommentsList] = useState(comments || []);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setCommentsList(comments || []);
  }, [comments]);

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) {
      toast.error('Comment cannot be empty');
      return;
    }

    setLoading(true);
    try {
      const response = await commentsAPI.createComment(api, postId, currentUserId, commentText);
      setCommentsList((prev) => [...prev, response.data]);
      setCommentText('');
      toast.success('Comment added');
    } catch (error) {
      toast.error('Failed to add comment');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await commentsAPI.deleteComment(api, commentId, currentUserId);
      setCommentsList((prev) => prev.filter((c) => c.id !== commentId));
      toast.success('Comment deleted');
    } catch (error) {
      toast.error('Failed to delete comment');
    }
  };

  const handleLikeComment = async (commentId) => {
    try {
      await commentsAPI.likeComment(api, commentId, currentUserId);
      setCommentsList((prev) =>
        prev.map((comment) =>
          comment.id === commentId
            ? {
                ...comment,
                liked: comment.liked?.some((u) => u.id === currentUserId)
                  ? comment.liked.filter((u) => u.id !== currentUserId)
                  : [...(comment.liked || []), user],
              }
            : comment
        )
      );
    } catch (error) {
      toast.error('Failed to like comment');
    }
  };

  return (
    <div className={`border-t ${isDark ? 'border-gray-800' : 'border-gray-200'} p-4 space-y-4`}>
      {/* Comments List */}
      <div className="space-y-4 max-h-64 overflow-y-auto">
        {commentsList.length === 0 ? (
          <p className={`text-sm text-center ${isDark ? 'text-gray-500' : 'text-gray-600'}`}>
            No comments yet. Be the first to comment!
          </p>
        ) : (
          commentsList.map((comment) => (
            <div key={comment.id} className="flex gap-3">
              <img
                src={comment.user?.profileImage || 'https://via.placeholder.com/32'}
                alt={comment.user?.firstName}
                className="w-8 h-8 rounded-full object-cover"
              />
              <div className="flex-1">
                <div className={`${isDark ? 'bg-gray-800' : 'bg-gray-100'} rounded-lg px-3 py-2`}>
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold">{comment.user?.firstName} {comment.user?.lastName}</p>
                      <p className="text-sm">{comment.content}</p>
                    </div>
                    {(comment.user?.id === currentUserId || postOwnerId === currentUserId) && (
                      <button
                        onClick={() => handleDeleteComment(comment.id)}
                        className={`p-1.5 rounded transition ${isDark ? 'hover:bg-red-500/30' : 'hover:bg-red-100'}`}
                      >
                        <Trash2 className="w-3.5 h-3.5 text-red-500" />
                      </button>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-4 mt-1 text-xs text-gray-500">
                  <button
                    onClick={() => handleLikeComment(comment.id)}
                    className="flex items-center gap-1 hover:text-red-500 transition"
                  >
                    <Heart
                      className={`w-3 h-3 ${
                        comment.liked?.some((u) => u.id === currentUserId) ? 'fill-red-500 text-red-500' : ''
                      }`}
                    />
                    {comment.liked?.length || 0}
                  </button>
                  <span>{formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Comment */}
      <form onSubmit={handleAddComment} className={`border-t ${isDark ? 'border-gray-800' : 'border-gray-200'} pt-4 flex gap-3`}>
        <img
          src={user?.profileImage || 'https://via.placeholder.com/32'}
          alt={user?.firstName}
          className="w-8 h-8 rounded-full object-cover"
        />
        <div className="flex-1 flex gap-2">
          <input
            type="text"
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder="Add a comment..."
            className={`flex-1 px-4 py-2 rounded-full border transition focus:outline-none focus:ring-2 focus:ring-pink-500 text-sm ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-100 border-gray-300 text-black'}`}
          />
          <button
            type="submit"
            disabled={loading || !commentText.trim()}
            className="px-4 py-2 text-pink-500 font-semibold hover:text-pink-600 disabled:text-gray-500 transition"
          >
            Post
          </button>
        </div>
      </form>
    </div>
  );
}
