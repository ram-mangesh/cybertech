package com.chat.serviceimpl;

import com.chat.entity.Storydtls;
import com.chat.entity.Userdtls;
import com.chat.entity.Commentdtls;
import com.chat.entity.Chatdtls;
import com.chat.entity.Messdtls;
import com.chat.repository.Storyrepo;
import com.chat.repository.Userrepo;
import com.chat.repository.Commentrepo;
import com.chat.service.Storyservice;
import com.chat.service.Chatservice;
import com.chat.service.messservice;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class StoryServiceImpl implements Storyservice {
    
    private final Storyrepo storyrepo;
    private final Userrepo userrepo;
    private final Commentrepo commentrepo;
    private final Chatservice chatservice;
    private final messservice messservice;
    
    public StoryServiceImpl(Storyrepo storyrepo, Userrepo userrepo, Commentrepo commentrepo, 
                            Chatservice chatservice, messservice messservice) {
        this.storyrepo = storyrepo;
        this.userrepo = userrepo;
        this.commentrepo = commentrepo;
        this.chatservice = chatservice;
        this.messservice = messservice;
    }
    
    @Override
    public Storydtls createStory(Storydtls story) {
        if (story.getUser() != null && story.getUser().getId() != null) {
            Userdtls u = userrepo.findById(story.getUser().getId()).orElse(null);
            story.setUser(u);
        }
        return storyrepo.save(story);
    }
    
    @Override
    public List<Storydtls> findStoryByUserId(Integer userId) {
        return storyrepo.findByUserId(userId);
    }
    
    @Override
    public List<Storydtls> findStoryFeed(Integer userId) {
        Userdtls user = userrepo.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        java.util.List<Integer> ids = new java.util.ArrayList<>(user.getFollowing());
        ids.add(userId);
        
        long twentyFourHoursAgo = System.currentTimeMillis() - (24 * 60 * 60 * 1000);
        return storyrepo.findStoryFeed(ids, twentyFourHoursAgo);
    }
    
    @Override
    public String deleteStory(Integer storyId, Integer userId) {
        storyrepo.deleteById(storyId);
        return "Story deleted successfully";
    }

    @Override
    public Storydtls markStoryAsViewed(Integer storyId, Integer userId) {
        Storydtls story = storyrepo.findById(storyId).orElseThrow(() -> new RuntimeException("Story not found"));
        if (!story.getViewedBy().contains(userId)) {
            story.getViewedBy().add(userId);
            return storyrepo.save(story);
        }
        return story;
    }

    @Override
    public Commentdtls addCommentToStory(Integer storyId, Commentdtls comment) {
        Storydtls story = storyrepo.findById(storyId).orElseThrow(() -> new RuntimeException("Story not found"));
        comment.setStory(story);
        
        Commentdtls savedComment = commentrepo.save(comment);
        story.getStoryComments().add(savedComment);
        storyrepo.save(story);

        // Also send as a DM
        try {
            Chatdtls chat = chatservice.createSingleChat(comment.getUser().getId(), story.getUser().getId());
            Messdtls message = new Messdtls();
            message.setChat(chat);
            message.setUser(comment.getUser());
            message.setContent("Replied to your story: " + comment.getContent());
            message.setTimestamp(System.currentTimeMillis());
            messservice.createMessage(message);
        } catch (Exception e) {
            System.err.println("Failed to send story reply as DM: " + e.getMessage());
        }
        
        return savedComment;
    }

    @Override
    public List<Userdtls> getStoryViewers(Integer storyId) {
        Storydtls story = storyrepo.findById(storyId).orElseThrow(() -> new RuntimeException("Story not found"));
        return userrepo.findAllById(story.getViewedBy());
    }

    @Override
    public Storydtls likeStory(Integer storyId, Integer userId) {
        Storydtls story = storyrepo.findById(storyId).orElseThrow(() -> new RuntimeException("Story not found"));
        if (story.getLikedBy().contains(userId)) {
            story.getLikedBy().remove(userId);
        } else {
            story.getLikedBy().add(userId);
        }
        return storyrepo.save(story);
    }
}
