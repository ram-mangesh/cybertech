package com.chat.serviceimpl;

import com.chat.entity.Messdtls;
import com.chat.entity.Chatdtls;
import com.chat.entity.Userdtls;
import com.chat.entity.Reelsdts;
import com.chat.entity.Postdtls;
import com.chat.repository.Messrepo;
import com.chat.repository.Userrepo;
import com.chat.repository.Chatrepo;
import com.chat.repository.Reelsrepo;
import com.chat.repository.Postrepo;
import com.chat.service.messservice;
import com.chat.service.NotificationService;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class messServiceImpl implements messservice {
    
    private final Messrepo messrepo;
    private final Userrepo userrepo;
    private final Chatrepo chatrepo;
    private final Reelsrepo reelsrepo;
    private final Postrepo postrepo;
    private final NotificationService notificationService;
    
    public messServiceImpl(Messrepo messrepo, Userrepo userrepo, Chatrepo chatrepo, Reelsrepo reelsrepo, Postrepo postrepo, NotificationService notificationService) {
        this.messrepo = messrepo;
        this.userrepo = userrepo;
        this.chatrepo = chatrepo;
        this.reelsrepo = reelsrepo;
        this.postrepo = postrepo;
        this.notificationService = notificationService;
    }
    
    @Override
    public Messdtls createMessage(Messdtls message) {
        if (message.getUser() != null && message.getUser().getId() != null) {
            Userdtls u = userrepo.findById(message.getUser().getId()).orElse(null);
            message.setUser(u);
        }
        if (message.getChat() != null && message.getChat().getId() != null) {
            Chatdtls c = chatrepo.findById(message.getChat().getId()).orElse(null);
            
            // Security Guard: Prevent Chat Injection IDOR
            if (c != null && message.getUser() != null) {
                boolean isMember = c.getUser().stream()
                        .anyMatch(u -> u.getId().equals(message.getUser().getId()));
                if (!isMember) {
                    throw new RuntimeException("Unauthorized: User is not a member of this chat");
                }
            }
            
            message.setChat(c);
        }
        if (message.getReel() != null && message.getReel().getId() != null) {
            Reelsdts r = reelsrepo.findById(message.getReel().getId()).orElse(null);
            message.setReel(r);
        }
        if (message.getPost() != null && message.getPost().getId() != null) {
            Postdtls p = postrepo.findById(message.getPost().getId()).orElse(null);
            message.setPost(p);
        }
        Messdtls savedMsg = messrepo.save(message);
        
        // Notify recipient if it's a shared reel
        if (savedMsg.getReel() != null) {
            // Find recipient (the other user in the chat)
            Userdtls sender = savedMsg.getUser();
            Chatdtls chat = savedMsg.getChat();
            Userdtls recipient = chat.getUser().stream()
                    .filter(u -> !u.getId().equals(sender.getId()))
                    .findFirst().orElse(null);
            
            if (recipient != null) {
                notificationService.createNotification(
                    sender, 
                    recipient, 
                    "SHARE_REEL", 
                    sender.getFirstName() + " shared a reel with you", 
                    savedMsg.getReel().getId()
                );
            }
        }
        
        return savedMsg;
    }
    
    @Override
    public List<Messdtls> findChatMessage(Integer chatId) {
        // We will filter this in the controller or here? Better here.
        // But we need the current user's ID to filter.
        // For now, let's just fetch all, and the client will filter or we'll pass userId.
        return messrepo.findByChatId(chatId);
    }
    
    @Override
    public String deleteMessage(Integer messageId, Integer userId) {
        Messdtls mess = messrepo.findById(messageId)
                .orElseThrow(() -> new RuntimeException("Message not found"));
        
        // Add user to deletedByUsers list instead of deleting
        if (!mess.getDeletedByUsers().contains(userId)) {
            mess.getDeletedByUsers().add(userId);
            messrepo.save(mess);
        }
        
        return "Message deleted for you";
    }

    @Override
    public void clearChatMessages(Integer chatId, Integer userId) {
        List<Messdtls> messages = messrepo.findByChatId(chatId);
        for (Messdtls mess : messages) {
            if (!mess.getDeletedByUsers().contains(userId)) {
                mess.getDeletedByUsers().add(userId);
            }
        }
        messrepo.saveAll(messages);
    }
}
