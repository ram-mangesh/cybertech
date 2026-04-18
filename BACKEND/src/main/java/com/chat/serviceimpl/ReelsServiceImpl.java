package com.chat.serviceimpl;

import com.chat.entity.Reelsdts;
import com.chat.entity.Userdtls;
import com.chat.repository.Reelsrepo;
import com.chat.repository.Userrepo;
import com.chat.repository.Commentrepo;
import com.chat.entity.Commentdtls;
import com.chat.service.Reelsservice;
import com.chat.service.NotificationService;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class ReelsServiceImpl implements Reelsservice {
    
    private final Reelsrepo reelsrepo;
    private final Userrepo userrepo;
    private final Commentrepo commentrepo;
    private final NotificationService notificationService;
    
    public ReelsServiceImpl(Reelsrepo reelsrepo, Userrepo userrepo, Commentrepo commentrepo, NotificationService notificationService) {
        this.reelsrepo = reelsrepo;
        this.userrepo = userrepo;
        this.commentrepo = commentrepo;
        this.notificationService = notificationService;
    }
    
    @Override
    public Reelsdts createReel(Reelsdts reel) {
        if (reel.getUser() != null && reel.getUser().getId() != null) {
            Userdtls user = userrepo.findById(reel.getUser().getId()).orElse(null);
            reel.setUser(user);
        }
        return reelsrepo.save(reel);
    }
    
    @Override
    public List<Reelsdts> findAllReels() {
        return reelsrepo.findAll();
    }
    
    @Override
    public List<Reelsdts> findUserReels(Integer userId) {
        return reelsrepo.findByUserId(userId);
    }
    
    @Override
    public String deleteReel(Integer reelId, Integer userId) {
        reelsrepo.deleteById(reelId);
        return "Reel deleted successfully";
    }

    @Override
    public Reelsdts likeReel(Integer reelId, Integer userId) {
        Reelsdts reel = reelsrepo.findById(reelId)
                .orElseThrow(() -> new RuntimeException("Reel not found"));
        Userdtls user = userrepo.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        if (reel.getLiked().contains(user)) {
            reel.getLiked().remove(user); // Unlike
        } else {
            reel.getLiked().add(user); // Like
            
            // Trigger Notification (only on new like)
            notificationService.createNotification(
                user, 
                reel.getUser(), 
                "LIKE_REEL", 
                user.getFirstName() + " liked your reel", 
                reelId
            );
        }
        return reelsrepo.save(reel);
    }

    @Override
    public Commentdtls commentOnReel(Integer reelId, Integer userId, Commentdtls comment) {
        Reelsdts reel = reelsrepo.findById(reelId)
                .orElseThrow(() -> new RuntimeException("Reel not found"));
        
        // Ensure the comment's user is set from the userId parameter if not already set
        if (comment.getUser() == null || comment.getUser().getId() == null) {
            Userdtls user = userrepo.findById(userId)
                    .orElseThrow(() -> new RuntimeException("User not found"));
            comment.setUser(user);
        } else {
            // If comment already has a user, ensure it matches the userId or fetch it
            Userdtls user = userrepo.findById(comment.getUser().getId()).orElse(null);
            comment.setUser(user);
        }
        
        comment.setReel(reel);
        Commentdtls savedComment = commentrepo.save(comment);
        
        // Trigger Notification
        if (savedComment.getUser() != null) {
            notificationService.createNotification(
                savedComment.getUser(), 
                reel.getUser(), 
                "COMMENT_REEL", 
                savedComment.getUser().getFirstName() + " commented on your reel", 
                reelId
            );
        }
        
        return savedComment;
    }
    @Override
    public Reelsdts reshareReel(Integer reelId, Integer userId) {
        Reelsdts reel = reelsrepo.findById(reelId)
                .orElseThrow(() -> new RuntimeException("Reel not found"));
        Userdtls user = userrepo.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        if (!reel.getResharedBy().contains(user)) {
             reel.getResharedBy().add(user);
             // Increment count
             reel.setReshareCount(reel.getReshareCount() != null ? reel.getReshareCount() + 1 : 1);
        }
        return reelsrepo.save(reel);
    }

    @Override
    public Reelsdts unreshareReel(Integer reelId, Integer userId) {
        Reelsdts reel = reelsrepo.findById(reelId)
                .orElseThrow(() -> new RuntimeException("Reel not found"));
        Userdtls user = userrepo.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        if (reel.getResharedBy().remove(user)) {
            // Decrement count
            int count = reel.getReshareCount() != null ? reel.getReshareCount() : 0;
            if (count > 0) count--;
            reel.setReshareCount(count);
        }
        return reelsrepo.save(reel);
    }
}
