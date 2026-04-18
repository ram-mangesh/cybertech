import React, { useState, useEffect, useRef } from 'react';
import { Phone, Video, VideoOff, Mic, MicOff, X, PhoneOff, User } from 'lucide-react';

export default function CallOverlay({ 
  isOpen, 
  onClose, 
  targetUser, 
  callType = 'video', // 'audio' or 'video'
  isIncoming = false,
  onAccept,
  onDecline
}) {
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(callType === 'audio');
  const [status, setStatus] = useState(isIncoming ? 'Incoming...' : 'Calling...');
  const [timer, setTimer] = useState(0);
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const [stream, setStream] = useState(null);

  useEffect(() => {
    setStatus(isIncoming ? 'Incoming...' : 'Calling...');
  }, [isIncoming, isOpen]);

  useEffect(() => {
    const onAccepted = () => {
      setStatus('In Call');
    };
    window.addEventListener('call-accepted', onAccepted);
    return () => window.removeEventListener('call-accepted', onAccepted);
  }, []);

  const handleInnerAccept = () => {
    setStatus('In Call');
    if (onAccept) onAccept();
  };

  useEffect(() => {
    if (isOpen) {
      startVideo();
    }
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [isOpen]);

  const startVideo = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: callType === 'video',
        audio: true
      });
      setStream(mediaStream);
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error("Error accessing media devices:", err);
    }
  };

  useEffect(() => {
    let interval;
    if (status === 'In Call') {
      interval = setInterval(() => setTimer(prev => prev + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [status]);

  const formatTime = (seconds) => {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[2000] bg-black/90 backdrop-blur-xl flex flex-col items-center justify-center p-6 animate-in fade-in duration-300">
      
      {/* Background/Remote Video */}
      <div className="absolute inset-0 overflow-hidden flex items-center justify-center">
        {!isVideoOff && status === 'In Call' ? (
          <video ref={remoteVideoRef} autoPlay playsInline className="w-full h-full object-cover opacity-60" />
        ) : (
          <div className="flex flex-col items-center gap-6">
            <div className="relative">
              <div className="w-32 h-32 md:w-48 md:h-48 rounded-full border-4 border-pink-500/30 overflow-hidden animate-pulse">
                <img 
                  src={targetUser?.profileImage || 'https://via.placeholder.com/200'} 
                  className="w-full h-full object-cover" 
                  alt="Avatar"
                />
              </div>
              <div className="absolute -bottom-2 -right-2 bg-pink-500 p-3 rounded-full shadow-lg">
                {callType === 'video' ? <Video className="w-6 h-6 text-white" /> : <Phone className="w-6 h-6 text-white" />}
              </div>
            </div>
            <div className="text-center">
              <h2 className="text-3xl md:text-5xl font-bold text-white mb-2">{targetUser?.firstName} {targetUser?.lastName}</h2>
              <p className="text-pink-400 font-medium tracking-widest uppercase text-sm">
                {status === 'In Call' ? formatTime(timer) : status}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Local Video Thumbnail (Self View) */}
      {!isVideoOff && (
        <div className="absolute top-8 right-8 w-32 h-48 md:w-40 md:h-60 bg-gray-900 rounded-2xl border-2 border-white/20 shadow-2xl overflow-hidden z-20">
           <video ref={localVideoRef} autoPlay muted playsInline className="w-full h-full object-cover" />
        </div>
      )}

      {/* Controls */}
      <div className="absolute bottom-12 left-0 right-0 flex items-center justify-center gap-6 md:gap-10 px-4 z-30">
        {isIncoming && status === 'Incoming...' ? (
          <>
            <button 
              onClick={onDecline}
              className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center hover:bg-red-600 transition-all hover:scale-110 shadow-xl"
            >
              <PhoneOff className="w-8 h-8 text-white" />
            </button>
            <button 
              onClick={handleInnerAccept}
              className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center hover:bg-green-600 transition-all hover:scale-110 shadow-xl animate-bounce"
            >
              <Phone className="w-8 h-8 text-white" />
            </button>
          </>
        ) : (
          <>
            <button 
              onClick={() => setIsMuted(!isMuted)}
              className={`w-14 h-14 rounded-full flex items-center justify-center transition-all hover:scale-110 backdrop-blur-md border border-white/20 ${isMuted ? 'bg-red-500/80' : 'bg-white/10 hover:bg-white/20'}`}
            >
              {isMuted ? <MicOff className="w-6 h-6 text-white" /> : <Mic className="w-6 h-6 text-white" />}
            </button>
            
            <button 
              onClick={onClose}
              className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center hover:bg-red-600 transition-all hover:scale-110 shadow-xl"
            >
              <PhoneOff className="w-8 h-8 text-white" />
            </button>

            {callType === 'video' && (
              <button 
                onClick={() => setIsVideoOff(!isVideoOff)}
                className={`w-14 h-14 rounded-full flex items-center justify-center transition-all hover:scale-110 backdrop-blur-md border border-white/20 ${isVideoOff ? 'bg-red-500/80' : 'bg-white/10 hover:bg-white/20'}`}
              >
                {isVideoOff ? <VideoOff className="w-6 h-6 text-white" /> : <Video className="w-6 h-6 text-white" />}
              </button>
            )}
          </>
        )}
      </div>

    </div>
  );
}
