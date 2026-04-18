import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, MessageCircle, Share2, Zap, Users, Smartphone, ArrowRight } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

export default function LandingPage() {
  const { isDark, toggleTheme } = useTheme();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const features = [
    {
      icon: Heart,
      title: 'Share Moments',
      description: 'Post photos and videos to share your life with friends and followers.',
    },
    {
      icon: Users,
      title: 'Connect',
      description: 'Follow friends, discover new accounts, and build your community.',
    },
    {
      icon: MessageCircle,
      title: 'Communicate',
      description: 'Send direct messages, create group chats, and stay connected.',
    },
    {
      icon: Share2,
      title: 'Engage',
      description: 'Like, comment, and share posts with your followers.',
    },
    {
      icon: Zap,
      title: 'Reels & Stories',
      description: 'Create and discover short videos and disappearing stories.',
    },
    {
      icon: Smartphone,
      title: 'Mobile Friendly',
      description: 'Seamless experience across all devices and screen sizes.',
    },
  ];

  return (
    <div className={`min-h-screen transition-colors duration-300 ${isDark ? 'bg-black text-white' : 'bg-white text-black'}`}>
      {/* Navigation */}
      <nav className={`sticky top-0 z-50 border-b transition-colors ${isDark ? 'border-gray-800 bg-black/95' : 'border-gray-200 bg-white/95'}`}>
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="text-2xl font-bold bg-gradient-to-r from-pink-500 via-purple-500 to-orange-400 bg-clip-text text-transparent">
            InstaClone
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={toggleTheme}
              className={`p-2 rounded-lg transition-colors ${isDark ? 'bg-gray-900 hover:bg-gray-800' : 'bg-gray-100 hover:bg-gray-200'}`}
            >
              {isDark ? '☀️' : '🌙'}
            </button>
            {isAuthenticated ? (
              <Link
                to="/home"
                className="px-6 py-2 bg-gradient-to-r from-pink-500 to-purple-500 rounded-lg font-semibold hover:shadow-lg transition"
              >
                Go to App
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className={`px-6 py-2 rounded-lg font-semibold transition ${isDark ? 'hover:bg-gray-900' : 'hover:bg-gray-100'}`}
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="px-6 py-2 bg-gradient-to-r from-pink-500 to-purple-500 rounded-lg font-semibold hover:shadow-lg transition"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className={`min-h-[calc(100vh-64px)] flex items-center justify-center py-20 px-4 ${isDark ? 'bg-gradient-to-b from-black to-gray-900' : 'bg-gradient-to-b from-white to-gray-50'}`}>
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12 items-center">
          {/* Left side - Content */}
          <div className="space-y-8">
            <h1 className="text-5xl md:text-6xl font-bold leading-tight">
              Share Your <span className="bg-gradient-to-r from-pink-500 via-purple-500 to-orange-400 bg-clip-text text-transparent">Story</span> with the World
            </h1>
            <p className={`text-xl leading-relaxed ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              Connect with friends, share moments, discover new communities, and explore inspiring content all in one place.
            </p>
            <div className="flex gap-4">
              {!isAuthenticated && (
                <>
                  <Link
                    to="/signup"
                    className="px-8 py-4 bg-gradient-to-r from-pink-500 to-purple-500 rounded-lg font-semibold text-white hover:shadow-xl transition flex items-center gap-2"
                  >
                    Get Started <ArrowRight size={20} />
                  </Link>
                  <Link
                    to="/login"
                    className={`px-8 py-4 rounded-lg font-semibold transition border-2 ${isDark ? 'border-gray-700 hover:border-gray-600' : 'border-gray-300 hover:border-gray-400'}`}
                  >
                    Sign In
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Right side - Visual */}
          <div className={`relative h-96 rounded-2xl overflow-hidden ${isDark ? 'bg-gray-900' : 'bg-gray-100'} p-8 shadow-2xl`}>
            <div className="grid grid-cols-2 gap-4 h-full">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className={`rounded-lg animate-pulse ${isDark ? 'bg-gray-800' : 'bg-gray-300'}`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className={`py-20 px-4 ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-16">Amazing Features</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div
                  key={index}
                  className={`p-8 rounded-2xl transition transform hover:scale-105 ${isDark ? 'bg-gray-800 hover:bg-gray-750' : 'bg-white hover:shadow-lg'}`}
                >
                  <Icon className="w-12 h-12 mb-4 text-pink-500" />
                  <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                  <p className={isDark ? 'text-gray-400' : 'text-gray-600'}>{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className={`py-16 px-4 ${isDark ? 'bg-black' : 'bg-white'}`}>
        <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-8 text-center">
          <div>
            <h3 className="text-4xl font-bold bg-gradient-to-r from-pink-500 to-purple-500 bg-clip-text text-transparent">10K+</h3>
            <p className={isDark ? 'text-gray-400' : 'text-gray-600'}>Active Users</p>
          </div>
          <div>
            <h3 className="text-4xl font-bold bg-gradient-to-r from-purple-500 to-orange-400 bg-clip-text text-transparent">50K+</h3>
            <p className={isDark ? 'text-gray-400' : 'text-gray-600'}>Posts Shared</p>
          </div>
          <div>
            <h3 className="text-4xl font-bold bg-gradient-to-r from-orange-400 to-pink-500 bg-clip-text text-transparent">100K+</h3>
            <p className={isDark ? 'text-gray-400' : 'text-gray-600'}>Interactions</p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className={`py-20 px-4 ${isDark ? 'bg-gradient-to-b from-gray-900 to-black' : 'bg-gradient-to-b from-gray-50 to-white'}`}>
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-6">Ready to Share Your Story?</h2>
          <p className={`text-lg mb-8 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
            Join thousands of creators sharing their moments and connecting with communities worldwide.
          </p>
          {!isAuthenticated && (
            <Link
              to="/signup"
              className="inline-block px-10 py-4 bg-gradient-to-r from-pink-500 via-purple-500 to-orange-400 rounded-lg font-bold text-white text-lg hover:shadow-2xl transition"
            >
              Create Account Now
            </Link>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className={`border-t py-8 px-4 ${isDark ? 'border-gray-800 bg-black' : 'border-gray-200 bg-white'}`}>
        <div className="max-w-6xl mx-auto text-center">
          <p className={isDark ? 'text-gray-500' : 'text-gray-600'}>
            © 2024 InstaClone. All rights reserved. | Built with React & Spring Boot
          </p>
        </div>
      </footer>
    </div>
  );
}
