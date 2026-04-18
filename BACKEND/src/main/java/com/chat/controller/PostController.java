package com.chat.controller;

import com.chat.entity.Postdtls;
import com.chat.service.PostService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/posts")
@CrossOrigin
public class PostController {
    
    private final PostService postService;
    
    public PostController(PostService postService) {
        this.postService = postService;
    }
    
    @PostMapping
    public ResponseEntity<Postdtls> createPost(@RequestBody Postdtls post) {
        try {
            Postdtls createdPost = postService.createNewPost(post);
            return ResponseEntity.status(HttpStatus.CREATED).body(createdPost);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }
    
    @GetMapping
    public ResponseEntity<List<Postdtls>> getAllPosts() {
        try {
            List<Postdtls> posts = postService.findAllPost();
            return ResponseEntity.ok(posts);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }
    
    @GetMapping("/{postId}")
    public ResponseEntity<Postdtls> getPostById(@PathVariable("postId") Integer postId) {
        try {
            Postdtls post = postService.findPostById(postId);
            return ResponseEntity.ok(post);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }
    }
    
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Postdtls>> getUserPosts(@PathVariable("userId") Integer userId) {
        try {
            List<Postdtls> posts = postService.findPostByUserId(userId);
            return ResponseEntity.ok(posts);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }
    
    @PutMapping("/{postId}")
    public ResponseEntity<Postdtls> updatePost(@PathVariable("postId") Integer postId, @RequestBody Postdtls post) {
        try {
            Postdtls updatedPost = postService.updatePost(post, postId);
            return ResponseEntity.ok(updatedPost);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }
    
    @DeleteMapping("/{postId}/{userId}")
    public ResponseEntity<String> deletePost(@PathVariable("postId") Integer postId, @PathVariable("userId") Integer userId) {
        try {
            String message = postService.deletePost(postId, userId);
            return ResponseEntity.ok(message);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }
    
    @PostMapping("/{postId}/like/{userId}")
    public ResponseEntity<Postdtls> likePost(@PathVariable("postId") Integer postId, @PathVariable("userId") Integer userId) {
        try {
            Postdtls post = postService.likePost(postId, userId);
            return ResponseEntity.ok(post);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }
    
    @PostMapping("/{postId}/save/{userId}")
    public ResponseEntity<Postdtls> savePost(@PathVariable("postId") Integer postId, @PathVariable("userId") Integer userId) {
        try {
            Postdtls post = postService.savePost(postId, userId);
            return ResponseEntity.ok(post);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }
    @GetMapping("/trending")
    public ResponseEntity<List<Postdtls>> getTrendingPosts() {
        return ResponseEntity.ok(new java.util.ArrayList<>());
    }
}
