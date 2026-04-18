package com.chat.serviceimpl;

import com.chat.entity.Commentdtls;
import com.chat.entity.Userdtls;
import com.chat.repository.Commentrepo;
import com.chat.repository.Userrepo;
import com.chat.service.CommentService;
import com.chat.service.NotificationService;
import com.chat.entity.Postdtls;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class CommentserviceImpl implements CommentService {
    
    private final Commentrepo commentrepo;
    private final Userrepo userrepo;
    private final NotificationService notificationService;
    
    public CommentserviceImpl(Commentrepo commentrepo, Userrepo userrepo, NotificationService notificationService) {
        this.commentrepo = commentrepo;
        this.userrepo = userrepo;
        this.notificationService = notificationService;
    }
    
    @Override
    public Commentdtls createComment(Commentdtls comment) {
        Commentdtls savedComment = commentrepo.save(comment);
        
        // Trigger Notification for Post Owner
        if (savedComment.getPost() != null && savedComment.getUser() != null) {
            Postdtls post = savedComment.getPost();
            notificationService.createNotification(
                savedComment.getUser(), 
                post.getUser(), 
                "COMMENT_POST", 
                savedComment.getUser().getFirstName() + " commented on your post", 
                post.getId()
            );
        }
        
        return savedComment;
    }
    
    @Override
    public Commentdtls findCommentById(Integer commentId) {
        return commentrepo.findById(commentId)
                .orElseThrow(() -> new RuntimeException("Comment not found"));
    }
    
    @Override
    public List<Commentdtls> findCommentByPostId(Integer postId) {
        return commentrepo.findByPostId(postId);
    }
    
    @Override
    public Commentdtls updateComment(Commentdtls comment, Integer commentId) {
        Commentdtls existingComment = findCommentById(commentId);
        if (comment.getContent() != null) {
            existingComment.setContent(comment.getContent());
        }
        return commentrepo.save(existingComment);
    }
    
    @Override
    public String deleteComment(Integer commentId, Integer userId) {
        Commentdtls comment = findCommentById(commentId);
        if (!comment.getUser().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized");
        }
        commentrepo.deleteById(commentId);
        return "Comment deleted successfully";
    }
    
    @Override
    public Commentdtls likeComment(Integer commentId, Integer userId) {
        Commentdtls comment = findCommentById(commentId);
        Userdtls user = userrepo.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        if (!comment.getLiked().contains(user)) {
            comment.getLiked().add(user);
            
            // Trigger Notification for Comment Owner
            notificationService.createNotification(
                user, 
                comment.getUser(), 
                "LIKE_COMMENT", 
                user.getFirstName() + " liked your comment", 
                comment.getId()
            );
        }
        return commentrepo.save(comment);
    }
    
    @Override
    public Commentdtls unlikeComment(Integer commentId, Integer userId) {
        Commentdtls comment = findCommentById(commentId);
        Userdtls user = userrepo.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        comment.getLiked().remove(user);
        return commentrepo.save(comment);
    }
}
