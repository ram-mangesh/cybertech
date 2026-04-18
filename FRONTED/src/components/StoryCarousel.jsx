import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { storiesAPI } from '../services/api';
import { Plus, X, Heart } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';

export default function StoryCarousel({ onAddStory, refreshTrigger }) {
  const { isDark } = useTheme();
  const { user, api } = useAuth();
  const navigate = useNavigate();
  const [stories, setStories] = useState([]);
  const [activeUserIndex, setActiveUserIndex] = useState(null);
  const [activeStoryIndex, setActiveStoryIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [replyText, setReplyText] = useState('');
  const [showViewers, setShowViewers] = useState(false);
  const [viewersList, setViewersList] = useState([]);

  useEffect(() => {
    if (user?.id) fetchStories();
  }, [user, refreshTrigger]);

  // Mark story as viewed when it's shown
  useEffect(() => {
    if (activeUserIndex !== null) {
      const story = stories[activeUserIndex].stories[activeStoryIndex];
      if (story && story.user?.id !== user?.id) {
        storiesAPI.markAsViewed(api, story.id, user.id).catch(console.error);
      }
    }
  }, [activeUserIndex, activeStoryIndex]);

  const fetchStories = async () => {
    try {
      const response = await storiesAPI.getFollowingStories(api, user.id);
      if (response && response.data) {
        // Group stories by user
        const grouped = response.data.reduce((acc, story) => {
          const uid = story.user?.id;
          // Skip stories where user is null/undefined
          if (!uid || !story.user) return acc;
          if (!acc[uid]) {
            acc[uid] = {
              user: story.user,
              stories: []
            };
          }
          acc[uid].stories.push(story);
          return acc;
        }, {});
        setStories(Object.values(grouped));
      }
    } catch (e) {
      console.error("Failed to load stories", e);
    }
  };

  const fetchViewersList = async (storyId) => {
    try {
      const response = await storiesAPI.getStoryViewers(api, storyId);
      if (response && response.data) setViewersList(response.data);
      setShowViewers(true);
    } catch (err) {
      toast.error('Failed to load viewers');
    }
  };

  const handleLikeStory = async (storyId) => {
    try {
      const response = await storiesAPI.likeStory(api, storyId, user.id);
      // Refresh local stories to reflect like
      fetchStories();
    } catch (err) {
      toast.error('Failed to like story');
    }
  };

  // Timer for story progress
  useEffect(() => {
    let timer;
    if (activeUserIndex !== null && !showViewers) {
      // Logic for timer...
      timer = setInterval(() => {
        setProgress(prev => {
          if (prev >= 100) {
            handleNext();
            return 0;
          }
          return prev + 2;
        });
      }, 100);
    }
    return () => clearInterval(timer);
  }, [activeUserIndex, activeStoryIndex, showViewers]);

  const handleNext = () => {
    const currentUserStories = stories[activeUserIndex].stories;
    if (activeStoryIndex < currentUserStories.length - 1) {
      setActiveStoryIndex(prev => prev + 1);
      setProgress(0);
    } else if (activeUserIndex < stories.length - 1) {
      setActiveUserIndex(prev => prev + 1);
      setActiveStoryIndex(0);
      setProgress(0);
    } else {
      closeViewer();
    }
  };

  const handlePrev = () => {
    if (activeStoryIndex > 0) {
      setActiveStoryIndex(prev => prev - 1);
      setProgress(0);
    } else if (activeUserIndex > 0) {
      setActiveUserIndex(prev => prev - 1);
      setActiveStoryIndex(stories[activeUserIndex - 1].stories.length - 1);
      setProgress(0);
    }
  };

  const closeViewer = () => {
    setActiveUserIndex(null);
    setActiveStoryIndex(0);
    setProgress(0);
    setReplyText('');
    setShowViewers(false);
  };

  const handleReply = async (e) => {
    if (e) e.preventDefault();
    if (!replyText.trim()) return;
    
    const storyId = stories[activeUserIndex].stories[activeStoryIndex].id;
    try {
      await storiesAPI.addStoryComment(api, storyId, user.id, replyText);
      toast.success('Reply sent!');
      setReplyText('');
    } catch (err) {
      toast.error('Failed to send reply');
    }
  };

  return (
    <div className={`${isDark ? 'bg-gray-900 border-gray-800' : 'bg-gray-50 border-gray-200'} border rounded-lg p-4 mb-6 overflow-x-auto custom-scrollbar`}>
      <div className="flex gap-4">
        {/* Your Story Button */}
        <div className="flex-shrink-0 flex flex-col items-center gap-2 cursor-pointer" 
             onClick={() => {
               const myIndex = stories.findIndex(s => s.user?.id === user?.id);
               if (myIndex !== -1) {
                 setActiveUserIndex(myIndex);
                 setActiveStoryIndex(0);
               } else {
                 onAddStory();
               }
             }}>
          <div className={`relative w-16 h-16 rounded-full border-2 ${stories.some(s => s.user?.id === user?.id) ? 'border-pink-500' : (isDark ? 'border-gray-700' : 'border-gray-300')} p-0.5`}>
            {user?.profileImage ? (
               <img src={user.profileImage} className="w-full h-full rounded-full object-cover" alt="me" />
            ) : (
               <div className="w-full h-full rounded-full bg-gray-800 flex items-center justify-center">
                 <Plus className="w-6 h-6 text-pink-500" />
               </div>
            )}
          </div>
          <span className="text-xs text-gray-400">Your story</span>
        </div>

        {/* Other Users' Stories */}
        {stories.filter(s => s.user?.id && s.user?.id !== user?.id).map((userGroup) => (
          <div 
             key={userGroup.user?.id} 
             onClick={() => {
               const actualIndex = stories.indexOf(userGroup);
               setActiveUserIndex(actualIndex);
               setActiveStoryIndex(0);
             }}
             className="flex-shrink-0 flex flex-col items-center gap-2 cursor-pointer group"
          >
            <div className={`w-16 h-16 rounded-full p-0.5 border-2 border-pink-500 group-hover:scale-105 transition duration-300`}>
              <img src={userGroup.user?.profileImage || 'https://via.placeholder.com/48'} alt="Story" className="w-full h-full rounded-full object-cover" />
            </div>
            <span className="text-xs text-center truncate w-16 text-gray-400">{userGroup.user?.firstName}</span>
          </div>
        ))}
      </div>

      {/* Modern Story Viewer Modal */}
      {activeUserIndex !== null && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black">
          <div className="relative w-full h-full max-w-lg md:h-[90vh] md:rounded-xl overflow-hidden bg-zinc-900 shadow-2xl flex flex-col">
            
            {/* Modal Content Sections */}
            {!showViewers ? (
               <>
                {/* Progress Bars */}
                <div className="absolute top-4 left-0 w-full px-2 flex gap-1 z-[110]">
                  {stories[activeUserIndex].stories.map((_, i) => (
                    <div key={i} className="h-1 flex-1 bg-white/30 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-white transition-all duration-100 ease-linear"
                        style={{ width: i < activeStoryIndex ? '100%' : i === activeStoryIndex ? `${progress}%` : '0%' }}
                      />
                    </div>
                  ))}
                </div>

                {/* Header */}
                <div className="absolute top-8 w-full p-4 flex justify-between items-center z-[110]">
                   <div 
                      className="flex items-center gap-3 text-white cursor-pointer hover:bg-white/10 p-1 rounded-lg transition"
                      onClick={() => { closeViewer(); navigate(`/profile/${stories[activeUserIndex].user?.id}`); }}
                   >
                      <img src={stories[activeUserIndex].user?.profileImage || 'https://via.placeholder.com/48'} className="w-8 h-8 rounded-full border border-pink-500" alt="profile"/>
                      <span className="font-bold">{stories[activeUserIndex].user?.firstName}</span>
                      <span className="text-xs opacity-60">
                        {formatDistanceToNow(stories[activeUserIndex].stories[activeStoryIndex].timestamp)} ago
                      </span>
                   </div>
                   <button onClick={closeViewer} className="text-white p-2">
                      <X className="w-6 h-6"/>
                   </button>
                </div>

                {/* Media Area */}
                <div className="relative flex-1 flex items-center justify-center bg-black">
                   <div className="absolute inset-0 flex z-[105]">
                     <div className="w-1/3 h-full cursor-pointer" onClick={handlePrev}></div>
                     <div className="w-2/3 h-full cursor-pointer" onClick={handleNext}></div>
                   </div>
                   <img src={stories[activeUserIndex].stories[activeStoryIndex].image} alt="Story" className="w-full h-full object-contain" />
                   
                   {stories[activeUserIndex].stories[activeStoryIndex].caption && (
                     <div className="absolute bottom-10 left-0 w-full text-center px-4 z-[110]">
                        <span className="bg-black/40 backdrop-blur-md text-white px-4 py-2 rounded-lg text-lg">
                          {stories[activeUserIndex].stories[activeStoryIndex].caption}
                        </span>
                     </div>
                   )}

                   {/* Activity Overlays */}
                   <div className="absolute bottom-24 left-4 flex gap-2 z-[110]">
                      {stories[activeUserIndex].user?.id === user.id ? (
                        <>
                          <button 
                            onClick={() => fetchViewersList(stories[activeUserIndex].stories[activeStoryIndex].id)}
                            className="flex items-center gap-2 bg-black/50 backdrop-blur-md px-3 py-1.5 rounded-full text-white text-sm hover:bg-black/80 transition"
                          >
                             <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                             <span>{stories[activeUserIndex].stories[activeStoryIndex].viewedBy?.length || 0}</span>
                          </button>
                          <div className="flex items-center gap-2 bg-black/50 backdrop-blur-md px-3 py-1.5 rounded-full text-white text-sm">
                             <Heart className="w-4 h-4 text-red-500 fill-current" />
                             <span>{stories[activeUserIndex].stories[activeStoryIndex].likedBy?.length || 0}</span>
                          </div>
                        </>
                      ) : (
                         <div className="flex items-center gap-2 bg-black/50 backdrop-blur-md px-3 py-1.5 rounded-full text-white text-sm">
                            <Heart className={stories[activeUserIndex].stories[activeStoryIndex].likedBy?.includes(user.id) ? "w-4 h-4 text-red-500 fill-current" : "w-4 h-4"} />
                            <span>{stories[activeUserIndex].stories[activeStoryIndex].likedBy?.length || 0}</span>
                         </div>
                      )}
                   </div>
                </div>

                {/* Footer Interaction */}
                <div className="p-4 bg-zinc-900 border-t border-white/10 z-[110] flex gap-2 items-center">
                   {stories[activeUserIndex].user?.id !== user.id ? (
                     <>
                      <form onSubmit={handleReply} className="flex-1 flex gap-2">
                        <input 
                          type="text" 
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          placeholder="Send message..."
                          className="flex-1 bg-transparent border border-white/30 rounded-full px-4 py-2 text-white text-sm focus:outline-none"
                        />
                        <button type="submit" className="text-white hover:text-pink-500">
                          <svg className="w-6 h-6 rotate-45" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"/></svg>
                        </button>
                      </form>
                      <button onClick={() => handleLikeStory(stories[activeUserIndex].stories[activeStoryIndex].id)} className="p-2">
                         <Heart className={stories[activeUserIndex].stories[activeStoryIndex].likedBy?.includes(user.id) ? "w-7 h-7 text-red-500 fill-current animate-bounce" : "w-7 h-7 text-white"} />
                      </button>
                     </>
                   ) : (
                      <button onClick={() => fetchViewersList(stories[activeUserIndex].stories[activeStoryIndex].id)} className="flex-1 text-center py-2 text-white/80 text-xs font-bold uppercase tracking-widest hover:text-white transition">
                        Viewers Activity
                      </button>
                   )}
                </div>
               </>
            ) : (
               /* Viewers List Modal Overlay */
               <div className="flex-1 flex flex-col bg-zinc-900 text-white animate-in slide-in-from-bottom duration-300">
                  <div className="p-4 border-b border-white/10 flex justify-between items-center">
                     <h3 className="font-bold text-lg">Story Viewers</h3>
                     <button onClick={() => setShowViewers(false)} className="p-2"><X className="w-6 h-6"/></button>
                  </div>
                  <div className="flex-1 overflow-y-auto p-4 space-y-4">
                     {viewersList.length === 0 ? (
                        <p className="text-center text-gray-400 mt-20">No viewers yet</p>
                     ) : (
                        viewersList.map(viewer => (
                           <div 
                              key={viewer.id} 
                              className="flex items-center justify-between cursor-pointer hover:bg-white/5 p-2 rounded-lg transition"
                              onClick={() => { closeViewer(); navigate(`/profile/${viewer.id}`); }}
                           >
                              <div className="flex items-center gap-3">
                                 <img src={viewer.profileImage || 'https://via.placeholder.com/48'} className="w-10 h-10 rounded-full object-cover" alt="p"/>
                                 <span className="font-medium">{viewer.firstName} {viewer.lastName}</span>
                              </div>
                              <button className="text-xs bg-white/10 px-3 py-1 rounded-full">Profile</button>
                           </div>
                        ))
                     )}
                  </div>
                  <div className="p-4 text-xs text-center text-gray-500 uppercase tracking-tighter">
                     Only you can see these views
                  </div>
               </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
