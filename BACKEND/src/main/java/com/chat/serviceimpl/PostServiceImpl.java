package com.chat.serviceimpl;

import com.chat.entity.Postdtls;
import com.chat.entity.Userdtls;
import com.chat.repository.Postrepo;
import com.chat.repository.Userrepo;
import com.chat.repository.Reelsrepo;
import com.chat.service.PostService;
import com.chat.service.NotificationService;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class PostServiceImpl implements PostService {
    
    private final Postrepo postrepo;
    private final Userrepo userrepo;
    private final Reelsrepo reelsrepo;
    private final NotificationService notificationService;
    
    public PostServiceImpl(Postrepo postrepo, Userrepo userrepo, Reelsrepo reelsrepo, NotificationService notificationService) {
        this.postrepo = postrepo;
        this.userrepo = userrepo;
        this.reelsrepo = reelsrepo;
        this.notificationService = notificationService;
    }
    
    @Override
    public Postdtls createNewPost(Postdtls post) {
        return postrepo.save(post);
    }
    
    @Override
    public Postdtls findPostById(Integer postId) {
        return postrepo.findById(postId)
                .orElseThrow(() -> new RuntimeException("Post not found"));
    }
    
    @Override
    public List<Postdtls> findAllPost() {
        return postrepo.findAll();
    }
    
    @Override
    public List<Postdtls> findPostByUserId(Integer userId) {
        return postrepo.findPostByUserId(userId);
    }
    
    @Override
    public Postdtls updatePost(Postdtls post, Integer postId) {
        Postdtls existingPost = findPostById(postId);
        if (post.getCaption() != null) existingPost.setCaption(post.getCaption());
        if (post.getImage() != null) existingPost.setImage(post.getImage());
        if (post.getVideo() != null) existingPost.setVideo(post.getVideo());
        return postrepo.save(existingPost);
    }
    
    @Override
    public String deletePost(Integer postId, Integer userId) {
        Postdtls post = findPostById(postId);
        if (!post.getUser().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized");
        }
        
        // If it's a reshared reel, decrement the count
        if (post.getReelId() != null) {
            reelsrepo.findById(post.getReelId()).ifPresent(reel -> {
                int count = reel.getReshareCount() != null ? reel.getReshareCount() : 0;
                if (count > 0) count--;
                reel.setReshareCount(count);
                reelsrepo.save(reel);
            });
        }

        postrepo.deleteById(postId);
        return "Post deleted successfully";
    }
    
    @Override
    public Postdtls likePost(Integer postId, Integer userId) {
        Postdtls post = findPostById(postId);
        Userdtls user = userrepo.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        if (post.getLiked().contains(user)) {
            post.getLiked().remove(user); // Unlike
        } else {
            post.getLiked().add(user); // Like
            
            // Trigger Notification (only on new like)
            notificationService.createNotification(
                user, 
                post.getUser(), 
                "LIKE_POST", 
                user.getFirstName() + " liked your post", 
                postId
            );
        }
        return postrepo.save(post);
    }
    
    @Override
    public Postdtls unlikePost(Integer postId, Integer userId) {
        Postdtls post = findPostById(postId);
        Userdtls user = userrepo.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        post.getLiked().remove(user);
        return postrepo.save(post);
    }
    
    @Override
    public Postdtls savePost(Integer postId, Integer userId) {
        Postdtls post = findPostById(postId);
        Userdtls user = userrepo.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        if (!user.getSavedPost().contains(post)) {
            user.getSavedPost().add(post);
        } else {
            user.getSavedPost().remove(post);
        }
        userrepo.save(user);
        return post;
    }
}
