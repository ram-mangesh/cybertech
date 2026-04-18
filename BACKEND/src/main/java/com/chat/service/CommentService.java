package com.chat.service;

import com.chat.entity.Commentdtls;
import java.util.List;

public interface CommentService {
    
    Commentdtls createComment(Commentdtls comment);
    
    Commentdtls findCommentById(Integer commentId);
    
    List<Commentdtls> findCommentByPostId(Integer postId);
    
    Commentdtls updateComment(Commentdtls comment, Integer commentId);
    
    String deleteComment(Integer commentId, Integer userId);
    
    Commentdtls likeComment(Integer commentId, Integer userId);
    
    Commentdtls unlikeComment(Integer commentId, Integer userId);
}
