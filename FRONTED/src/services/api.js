import { useAuth } from '../context/AuthContext';

const API_BASE_URL = 'http://localhost:8086';

// Helper: Convert File to Base64
const fileToBase64 = (file) => new Promise((resolve, reject) => {
  if (!file) return resolve(null);
  const reader = new FileReader();
  reader.readAsDataURL(file);
  reader.onload = () => resolve(reader.result);
  reader.onerror = error => reject(error);
});

// Posts API
export const postsAPI = {
  // Create a new post
  createPost: async (api, formData) => {
    const postData = {};
    for (let [key, value] of formData.entries()) {
      if (value instanceof File && value.size > 0) {
        postData[key] = await fileToBase64(value);
      } else if (key === 'userId' || key === 'user') {
        postData.user = { id: parseInt(value) };
      } else if (key === 'reelId') {
        postData.reelId = parseInt(value);
      } else {
        postData[key] = value;
      }
    }
    return api.post('/api/posts', postData);
  },

  // Get all posts (feed)
  getAllPosts: async (api, page = 0, limit = 10) => {
    return api.get(`/api/posts?page=${page}&limit=${limit}`);
  },

  // Get posts by user
  getPostsByUserId: async (api, userId) => {
    return api.get(`/api/posts/user/${userId}`);
  },

  // Get single post
  getPostById: async (api, postId) => {
    return api.get(`/api/posts/${postId}`);
  },

  // Update post
  updatePost: async (api, postId, data) => {
    return api.put(`/api/posts/${postId}`, data);
  },

  // Delete post
  deletePost: async (api, postId, userId) => {
    return api.delete(`/api/posts/${postId}/${userId}`);
  },

  // Like post
  likePost: async (api, postId, userId) => {
    return api.post(`/api/posts/${postId}/like/${userId}`);
  },

  // Save post
  savePost: async (api, postId, userId) => {
    return api.post(`/api/posts/${postId}/save/${userId}`);
  },

  // Get trending posts
  getTrendingPosts: async (api) => {
    return api.get('/api/posts/trending');
  },

  // Get feed (posts from following users)
  getFeed: async (api, userId, page = 0, limit = 10) => {
    return api.get(`/api/users/${userId}/feed?page=${page}&limit=${limit}`);
  },
};

// Comments API
export const commentsAPI = {
  // Create comment
  createComment: async (api, postId, userId, content) => {
    return api.post(`/api/comments`, {
      content,
      postId,
      userId,
    });
  },

  // Get comments for post
  getCommentsByPostId: async (api, postId) => {
    return api.get(`/api/posts/${postId}/comments`);
  },

  // Delete comment
  deleteComment: async (api, commentId, userId) => {
    return api.delete(`/api/comments/${commentId}/${userId}`);
  },

  // Like comment
  likeComment: async (api, commentId, userId) => {
    return api.post(`/api/comments/${commentId}/like/${userId}`);
  },

  // Update comment
  updateComment: async (api, commentId, content) => {
    return api.put(`/api/comments/${commentId}`, { content });
  },
};

// Users API
export const usersAPI = {
  // Get user profile
  getUserProfile: async (api, userId) => {
    return api.get(`/api/users/${userId}`);
  },

  // Get current user
  getCurrentUser: async (api) => {
    return api.get('/api/users/profile');
  },

  // Update profile
  updateProfile: async (api, userId, data) => {
    let payload = data;
    if (data instanceof FormData) {
      payload = {};
      for (let [key, value] of data.entries()) {
        if (value instanceof File && value.size > 0) {
          payload[key] = await fileToBase64(value);
        } else {
          payload[key] = value;
        }
      }
    }
    return api.put(`/api/users/${userId}`, payload);
  },

  // Follow user
  followUser: async (api, userId, targetUserId) => {
    return api.post(`/api/users/${userId}/follow/${targetUserId}`);
  },

  // Unfollow user
  unfollowUser: async (api, userId, targetUserId) => {
    return api.delete(`/api/users/${userId}/follow/${targetUserId}`);
  },

  // Get followers
  getFollowers: async (api, userId) => {
    return api.get(`/api/users/${userId}/followers`);
  },

  // Get following
  getFollowing: async (api, userId) => {
    return api.get(`/api/users/${userId}/following`);
  },

  // Search users
  searchUsers: async (api, query) => {
    return api.get(`/api/users/search?q=${query}`);
  },

  // Get all users (for discover)
  getAllUsers: async (api, page = 0, limit = 10) => {
    return api.get(`/api/users?page=${page}&limit=${limit}`);
  },

  // Get saved posts
  getSavedPosts: async (api, userId) => {
    return api.get(`/api/users/${userId}/saved-posts`);
  },
};

// Messages API
export const messagesAPI = {
  // Create or get chat
  createChat: async (api, userId, targetUserId) => {
    return api.post('/api/chats', { 
       user: [
         { id: userId },
         { id: targetUserId }
       ],
       chatName: 'Chat',
       timestamp: Date.now()
    });
  },

  // Get user chats
  getUserChats: async (api, userId) => {
    return api.get(`/api/chats/user/${userId}`);
  },

  // Get chat messages
  getChatMessages: async (api, chatId) => {
    return api.get(`/api/messages/chat/${chatId}`);
  },

  // Send message
  sendMessage: async (api, chatId, userId, content, image = null, post = null) => {
    return api.post(`/api/messages`, {
      content,
      image,
      chat: { id: chatId },
      user: { id: userId },
      post: post ? { id: post.id } : null
    });
  },

  // Share post (sends a message with post)
  sharePost: async (api, senderId, recipientId, postId, content = "Shared a post") => {
    // First find/create chat
    const chatResponse = await api.post(`/api/chats/single`, {
      userId1: senderId,
      userId2: recipientId
    });
    const chatId = chatResponse.data.id;
    
    // Send message with post
    return api.post(`/api/messages`, {
      content,
      user: { id: senderId },
      chat: { id: chatId },
      post: { id: postId }
    });
  },

  // Delete message
  deleteMessage: async (api, messageId, userId) => {
    return api.delete(`/api/messages/${messageId}/${userId}`);
  },

  // Clear chat
  clearChat: async (api, chatId, userId) => {
    return api.delete(`/api/messages/chat/${chatId}/${userId}`);
  },

  deleteChat: async (api, chatId, userId) => {
    return api.delete(`/api/chats/${chatId}/${userId}`);
  },
  
  // Share reel (sends a message with reel)
  shareReel: async (api, senderId, recipientId, reelId, content = "Shared a reel") => {
    // First find/create chat
    const chatResponse = await api.post(`/api/chats/single`, {
      userId1: senderId,
      userId2: recipientId
    });
    const chatId = chatResponse.data.id;
    
    // Send message with reel
    return api.post(`/api/messages`, {
      content,
      user: { id: senderId },
      chat: { id: chatId },
      reel: { id: reelId }
    });
  },
};

// Stories API
export const storiesAPI = {
  // Create story
  createStory: async (api, userId, image, caption = '') => {
    let base64Image = null;
    if (image instanceof File) {
       base64Image = await fileToBase64(image);
    } else {
       base64Image = image;
    }
    return api.post(`/api/stories`, {
      user: { id: userId },
      image: base64Image,
      caption: caption
    });
  },

  // Get user stories
  getUserStories: async (api, userId) => {
    return api.get(`/api/stories/user/${userId}`);
  },

  // Get stories from following (Feed)
  getFollowingStories: async (api, userId) => {
    return api.get(`/api/stories/feed/${userId}`);
  },

  // Delete story
  deleteStory: async (api, storyId, userId) => {
    return api.delete(`/api/stories/${storyId}/${userId}`);
  },

  // Mark as viewed
  markAsViewed: async (api, storyId, userId) => {
    return api.put(`/api/stories/${storyId}/view/${userId}`);
  },

  // Add comment/reply to story
  addStoryComment: async (api, storyId, userId, content) => {
    return api.post(`/api/stories/${storyId}/comment`, {
      user: { id: userId },
      content: content
    });
  },

  // Like story
  likeStory: async (api, storyId, userId) => {
    return api.put(`/api/stories/${storyId}/like/${userId}`);
  },

  // Get story viewers (User details)
  getStoryViewers: async (api, storyId) => {
    return api.get(`/api/stories/${storyId}/viewers`);
  },
};

// Reels API
export const reelsAPI = {
  // Create reel
  createReel: async (api, userId, video, title) => {
    let base64Video = null;
    if (video instanceof File) {
       base64Video = await fileToBase64(video);
    } else {
       base64Video = video;
    }
    return api.post(`/api/reels`, {
      user: { id: userId },
      video: base64Video,
      title: title
    });
  },

  // Get all reels
  getAllReels: async (api, page = 0, limit = 10) => {
    return api.get(`/api/reels?page=${page}&limit=${limit}`);
  },

  // Get user reels
  getUserReels: async (api, userId) => {
    return api.get(`/api/reels/user/${userId}`);
  },

  // Like reel
  likeReel: async (api, reelId, userId) => {
    return api.post(`/api/reels/${reelId}/like/${userId}`);
  },

  // Comment on reel
  commentOnReel: async (api, reelId, userId, content) => {
    return api.post(`/api/reels/${reelId}/comments/${userId}`, {
      content,
    });
  },

  // Reshare reel (increment count)
  reshareReel: async (api, reelId, userId) => {
    return api.post(`/api/reels/${reelId}/reshare/${userId}`);
  },

  // Unreshare reel (decrement count)
  unreshareReel: async (api, reelId, userId) => {
    return api.post(`/api/reels/${reelId}/unreshare/${userId}`);
  },
};

// Notifications API
export const notificationsAPI = {
  getNotifications: async (api, userId) => {
    return api.get(`/api/notifications/user/${userId}`);
  },
  markAsRead: async (api, notificationId) => {
    return api.put(`/api/notifications/${notificationId}/read`);
  },
};
