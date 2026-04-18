import React, { useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { postsAPI, reelsAPI, storiesAPI } from '../services/api';
import toast from 'react-hot-toast';
import { X, Upload, Image as ImageIcon, Video, Film, History } from 'lucide-react';

export default function CreatePostModal({ isOpen, onClose, onPostCreated, defaultTab = 'post' }) {
  const { isDark } = useTheme();
  const { user, api } = useAuth();
  const [type, setType] = useState(defaultTab); // post, reel, story
  const [caption, setCaption] = useState('');
  const [image, setImage] = useState(null);
  const [video, setVideo] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (type === 'reel') {
        toast.error('Reels must be videos!');
        return;
      }
      setImage(file);
      setVideo(null);
      const reader = new FileReader();
      reader.onload = (e) => setPreview(e.target.result);
      reader.readAsDataURL(file);
    }
  };

  const handleVideoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (type === 'story') {
        toast.error('Stories must be images currently!');
        return;
      }
      setVideo(file);
      setImage(null);
      const reader = new FileReader();
      reader.onload = (e) => setPreview(e.target.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!image && !video) {
      toast.error('Please select an image or video');
      return;
    }

    setLoading(true);
    try {
      if (type === 'reel') {
         if (!video) { toast.error("Reel requires a video"); return; }
         await reelsAPI.createReel(api, user.id, video, caption);
         toast.success('Reel created successfully!');
      } else if (type === 'story') {
         if (!image) { toast.error("Story requires an image"); return; }
         await storiesAPI.createStory(api, user.id, image, caption);
         toast.success('Story created successfully!');
      } else {
        const formData = new FormData();
        if (image) formData.append('image', image);
        if (video) formData.append('video', video);
        formData.append('caption', caption);
        formData.append('userId', user.id);

        await postsAPI.createPost(api, formData);
        toast.success('Post created successfully!');
      }
      
      setCaption('');
      setImage(null);
      setVideo(null);
      setPreview(null);
      onPostCreated();
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create ' + type);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur">
      <div className={`${isDark ? 'bg-gray-900' : 'bg-white'} rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto`}>
        {/* Header */}
        <div className={`flex items-center justify-between p-4 border-b ${isDark ? 'border-gray-800' : 'border-gray-200'}`}>
          <h2 className="text-xl font-bold capitalize">Create {type}</h2>
          <button
            onClick={onClose}
            className={`p-2 rounded hover:${isDark ? 'bg-gray-800' : 'bg-gray-100'} transition`}
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Type Selector */}
        <div className={`flex border-b ${isDark ? 'border-gray-800' : 'border-gray-200'}`}>
           <button type="button" onClick={() => setType('post')} className={`flex-1 py-3 font-semibold transition flex justify-center items-center gap-2 ${type === 'post' ? 'text-pink-500 border-b-2 border-pink-500' : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800'}`}>
              <ImageIcon className="w-4 h-4" /> Post
           </button>
           <button type="button" onClick={() => { setType('reel'); setImage(null); }} className={`flex-1 py-3 font-semibold transition flex justify-center items-center gap-2 ${type === 'reel' ? 'text-pink-500 border-b-2 border-pink-500' : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800'}`}>
              <Film className="w-4 h-4" /> Reel
           </button>
           <button type="button" onClick={() => { setType('story'); setVideo(null); }} className={`flex-1 py-3 font-semibold transition flex justify-center items-center gap-2 ${type === 'story' ? 'text-pink-500 border-b-2 border-pink-500' : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800'}`}>
              <History className="w-4 h-4" /> Story
           </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Preview */}
          {preview && (
            <div className="relative">
              {image ? (
                <img src={preview} alt="Preview" className="w-full rounded-lg" />
              ) : (
                <video src={preview} className="w-full rounded-lg" controls />
              )}
              <button
                type="button"
                onClick={() => {
                  setImage(null);
                  setVideo(null);
                  setPreview(null);
                }}
                className="absolute top-2 right-2 p-2 bg-black/50 rounded-full hover:bg-black/70 transition"
              >
                <X className="w-6 h-6 text-white" />
              </button>
            </div>
          )}

          {/* Upload Area */}
          {!preview && (
            <div className={`border-2 border-dashed rounded-lg p-12 text-center ${isDark ? 'border-gray-700' : 'border-gray-300'}`}>
              <div className="space-y-4">
                <Upload className="w-12 h-12 mx-auto text-gray-500" />
                <div className="space-y-2">
                  <p className="font-semibold">Click to upload or drag and drop</p>
                  <p className={isDark ? 'text-gray-500' : 'text-gray-600'}>PNG, JPG, GIF or MP4</p>
                </div>
                <div className="flex gap-4 justify-center">
                  <label className={`px-4 py-2 text-white rounded-lg cursor-pointer transition flex items-center gap-2 ${type === 'reel' ? 'bg-gray-400 cursor-not-allowed hidden' : 'bg-pink-500 hover:bg-pink-600'}`}>
                    <ImageIcon className="w-4 h-4" />
                    Image
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                      disabled={type === 'reel'}
                    />
                  </label>
                  <label className={`px-4 py-2 text-white rounded-lg cursor-pointer transition flex items-center gap-2 ${type === 'story' ? 'bg-gray-400 cursor-not-allowed hidden' : 'bg-purple-500 hover:bg-purple-600'}`}>
                    <Video className="w-4 h-4" />
                    Video
                    <input
                      type="file"
                      accept="video/*"
                      onChange={handleVideoChange}
                      className="hidden"
                      disabled={type === 'story'}
                    />
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* Caption */}
          <div>
            <label className="block text-sm font-semibold mb-2">Caption</label>
            <textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Write a caption..."
              rows="4"
              className={`w-full px-4 py-2 rounded-lg border transition focus:outline-none focus:ring-2 focus:ring-pink-500 ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-300 text-black'}`}
            />
          </div>

          {/* Buttons */}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className={`flex-1 py-2 rounded-lg transition ${isDark ? 'bg-gray-800 hover:bg-gray-700' : 'bg-gray-200 hover:bg-gray-300'}`}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !preview}
              className="flex-1 py-2 bg-gradient-to-r from-pink-500 to-purple-500 text-white font-semibold rounded-lg hover:shadow-lg transition disabled:opacity-50"
            >
              {loading ? 'Posting...' : 'Post'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
