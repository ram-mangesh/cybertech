package com.chat.service;

import com.chat.entity.Storydtls;
import com.chat.entity.Commentdtls;
import com.chat.entity.Userdtls;
import java.util.List;

public interface Storyservice {
    
    Storydtls createStory(Storydtls story);
    
    List<Storydtls> findStoryByUserId(Integer userId);
    
    List<Storydtls> findStoryFeed(Integer userId);
    
    String deleteStory(Integer storyId, Integer userId);
    
    Storydtls markStoryAsViewed(Integer storyId, Integer userId);
    
    Commentdtls addCommentToStory(Integer storyId, Commentdtls comment);

    List<Userdtls> getStoryViewers(Integer storyId);

    Storydtls likeStory(Integer storyId, Integer userId);
}
