package com.chat.serviceimpl;

import com.chat.entity.Chatdtls;
import com.chat.entity.Userdtls;
import com.chat.repository.Chatrepo;
import com.chat.repository.Userrepo;
import com.chat.service.Chatservice;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ChatserviceImpl implements Chatservice {
    
    private final Chatrepo chatrepo;
    private final Userrepo userrepo;
    
    public ChatserviceImpl(Chatrepo chatrepo, Userrepo userrepo) {
        this.chatrepo = chatrepo;
        this.userrepo = userrepo;
    }
    
    @Override
    public Chatdtls createChat(Chatdtls chat) {
        return chatrepo.save(chat);
    }
    
    @Override
    public Chatdtls findChatById(Integer chatId) {
        return chatrepo.findById(chatId)
                .orElseThrow(() -> new RuntimeException("Chat not found"));
    }
    
    @Override
    public List<Chatdtls> findUserChat(Integer userId) {
        List<Chatdtls> chats = chatrepo.findChatByUserId(userId);
        return chats.stream()
                .filter(chat -> !chat.getDeletedByUsers().contains(userId))
                .collect(Collectors.toList());
    }
    
    @Override
    public String deleteChat(Integer chatId, Integer userId) {
        Chatdtls chat = findChatById(chatId);
        if (!chat.getDeletedByUsers().contains(userId)) {
            chat.getDeletedByUsers().add(userId);
            chatrepo.save(chat);
        }
        return "Chat deleted for you successfully";
    }

    @Override
    public Chatdtls createSingleChat(Integer userId1, Integer userId2) {
        List<Chatdtls> chats = findUserChat(userId1);
        for(Chatdtls chat : chats) {
            // A single chat must have exactly 2 users
            if(chat.getUser().size() == 2) {
                boolean hasU1 = false;
                boolean hasU2 = false;
                for(Userdtls u : chat.getUser()) {
                    if(u.getId().equals(userId1)) hasU1 = true;
                    if(u.getId().equals(userId2)) hasU2 = true;
                }
                if(hasU1 && hasU2) {
                    // Restore if deleted for either user
                    if (chat.getDeletedByUsers().contains(userId1)) chat.getDeletedByUsers().remove(userId1);
                    if (chat.getDeletedByUsers().contains(userId2)) chat.getDeletedByUsers().remove(userId2);
                    return chatrepo.save(chat);
                }
            }
        }
        
        Chatdtls chat = new Chatdtls();
        chat.getUser().add(userrepo.findById(userId1).orElseThrow());
        chat.getUser().add(userrepo.findById(userId2).orElseThrow());
        return chatrepo.save(chat);
    }
}
