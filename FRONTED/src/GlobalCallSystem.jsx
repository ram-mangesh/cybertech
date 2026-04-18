import React, { useState, useEffect } from 'react';
import { useAuth } from './context/AuthContext';
import { messagesAPI } from './services/api';
import CallOverlay from './components/CallOverlay';
import toast from 'react-hot-toast';

export default function GlobalCallSystem() {
  const { api, user, isAuthenticated } = useAuth();
  const [callState, setCallState] = useState({ isOpen: false, type: 'video', isIncoming: false, targetUser: null });

  useEffect(() => {
    // Listen for manual call initiation from other components
    const handleStartCallEvent = (e) => {
      const { type, targetUser, chatId } = e.detail;
      setCallState({ 
        isOpen: true, 
        type: type, 
        isIncoming: false, 
        targetUser: targetUser,
        chatId: chatId  // <-- store chatId so sender can send CALL_END
      });
    };

    window.addEventListener('start-call', handleStartCallEvent);
    
    let interval;
    if (isAuthenticated && user?.id) {
       interval = setInterval(checkCallSignals, 3000); // Check every 3s for faster picking up
    }
    return () => {
      window.removeEventListener('start-call', handleStartCallEvent);
      clearInterval(interval);
    };
  }, [isAuthenticated, user, callState.isOpen]);

  const checkCallSignals = async () => {
    try {
      const response = await messagesAPI.getUserChats(api, user.id);
      const allChats = response.data || [];

      for (const chat of allChats) {
        const msgs = chat.message || [];
        const lastMsg = msgs[msgs.length - 1];
        
        // Check CALL_END from the other user (anyone in chat, not just sender)
        if (callState.isOpen && lastMsg.content === 'CALL_END' && lastMsg.user?.id !== user?.id) {
          const isRecent = (Date.now() - lastMsg.timestamp) < 10000;
          if (isRecent) {
            setCallState(prev => ({ ...prev, isOpen: false }));
            toast('Call ended', { icon: '📞' });
            break;
          }
        }

        if (lastMsg && lastMsg.user?.id !== user?.id) {
          // Detect Incoming Call
          if (!callState.isOpen && lastMsg.content?.startsWith('CALL_INIT:')) {
            const type = lastMsg.content.split(':')[1];
            const isRecent = (Date.now() - lastMsg.timestamp) < 12000;
            if (isRecent) {
               setCallState({ 
                 isOpen: true, 
                 type: type, 
                 isIncoming: true, 
                 targetUser: lastMsg.user,
                 chatId: chat.id 
               });
               break;
            }
          }
          
          // Detect Call Acceptance or End
          if (callState.isOpen) {
            if (!callState.isIncoming && lastMsg.content === 'CALL_ACCEPT') {
              const isVeryRecent = (Date.now() - lastMsg.timestamp) < 10000;
              if (isVeryRecent) {
                window.dispatchEvent(new CustomEvent('call-accepted'));
              }
            }
          }
        }
      }
    } catch (error) { }
  };

  const handleEndCall = async () => {
    setCallState(prev => ({ ...prev, isOpen: false }));
    if (!callState.chatId) return;
    try {
      await messagesAPI.sendMessage(api, callState.chatId, user.id, 'CALL_END');
    } catch (e) { }
  };

  const handleAcceptCall = async () => {
    if (!callState.chatId) return;
    try {
      await messagesAPI.sendMessage(api, callState.chatId, user.id, 'CALL_ACCEPT');
      toast.success("Call connected!");
    } catch (e) { }
  };

  if (!isAuthenticated) return null;

  return (
    <CallOverlay
      isOpen={callState.isOpen}
      callType={callState.type}
      isIncoming={callState.isIncoming}
      targetUser={callState.targetUser}
      onClose={handleEndCall}
      onAccept={handleAcceptCall}
      onDecline={() => {
          handleEndCall();
          toast('Call declined', { icon: '📞' });
      }}
    />
  );
}
