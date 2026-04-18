package com.chat.service;

import com.chat.entity.Reelsdts;
import java.util.List;

public interface Reelsservice {
    
    Reelsdts createReel(Reelsdts reel);
    
    List<Reelsdts> findAllReels();
    
    List<Reelsdts> findUserReels(Integer userId);
    
    String deleteReel(Integer reelId, Integer userId);
    
    Reelsdts likeReel(Integer reelId, Integer userId);
    com.chat.entity.Commentdtls commentOnReel(Integer reelId, Integer userId, com.chat.entity.Commentdtls comment);
    
    Reelsdts reshareReel(Integer reelId, Integer userId);

    Reelsdts unreshareReel(Integer reelId, Integer userId);
}
