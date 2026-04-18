package com.chat.service;

import com.chat.entity.Chatdtls;
import java.util.List;

public interface Chatservice {
    
    Chatdtls createChat(Chatdtls chat);
    
    Chatdtls findChatById(Integer chatId);
    
    List<Chatdtls> findUserChat(Integer userId);
    
    String deleteChat(Integer chatId, Integer userId);
    
    Chatdtls createSingleChat(Integer userId1, Integer userId2);
}
