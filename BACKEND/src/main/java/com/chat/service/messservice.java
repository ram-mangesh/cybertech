package com.chat.service;

import com.chat.entity.Messdtls;
import java.util.List;

public interface messservice {
    
    Messdtls createMessage(Messdtls message);
    
    List<Messdtls> findChatMessage(Integer chatId);
    
    String deleteMessage(Integer messageId, Integer userId);
    
    void clearChatMessages(Integer chatId, Integer userId);
}
