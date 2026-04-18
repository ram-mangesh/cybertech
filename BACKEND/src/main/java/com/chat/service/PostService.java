package com.chat.service;

import com.chat.entity.Postdtls;
import java.util.List;

public interface PostService {
    
    Postdtls createNewPost(Postdtls post);
    
    Postdtls findPostById(Integer postId);
    
    List<Postdtls> findAllPost();
    
    List<Postdtls> findPostByUserId(Integer userId);
    
    Postdtls updatePost(Postdtls post, Integer postId);
    
    String deletePost(Integer postId, Integer userId);
    
    Postdtls likePost(Integer postId, Integer userId);
    
    Postdtls unlikePost(Integer postId, Integer userId);
    
    Postdtls savePost(Integer postId, Integer userId);
}
