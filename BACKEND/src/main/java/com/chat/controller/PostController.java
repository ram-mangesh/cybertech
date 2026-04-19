package com.chat.controller;

import com.chat.config.AuthorizationService;
import com.chat.entity.Postdtls;
import com.chat.entity.Userdtls;
import com.chat.service.PostService;
import com.chat.service.Userservice;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/posts")
@CrossOrigin
public class PostController {
    
    private final PostService postService;
    private final Userservice userservice;
    private final AuthorizationService authz;
    
    public PostController(PostService postService, Userservice userservice, AuthorizationService authz) {
        this.postService = postService;
        this.userservice = userservice;
        this.authz = authz;
    }

    private Integer getLoggedInUserId() throws Exception {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        Userdtls user = userservice.findUserByEmail(auth.getName());
        return user.getId();
    }
    
    @PostMapping
    public ResponseEntity<Postdtls> createPost(@RequestBody Postdtls post) {
        try {
            // Securely assign the newly created post to the logged in user
            Userdtls user = new Userdtls();
            user.setId(getLoggedInUserId());
            post.setUser(user);
            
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
    
    // Owner OR admin can update a post
    @PutMapping("/{postId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Postdtls> updatePost(@PathVariable("postId") Integer postId, @RequestBody Postdtls post) {
        try {
            Postdtls currentPost = postService.findPostById(postId);
            // Combined check: must be post owner OR ADMIN
            if (!authz.isOwnerOrAdmin(currentPost.getUser().getId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
            }
            Postdtls updatedPost = postService.updatePost(post, postId);
            return ResponseEntity.ok(updatedPost);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }
    
    // Owner OR admin can delete a post
    @DeleteMapping("/{postId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<String> deletePost(@PathVariable("postId") Integer postId) {
        try {
            Postdtls post = postService.findPostById(postId);
            if (!authz.isOwnerOrAdmin(post.getUser().getId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Not authorized");
            }
            String message = postService.deletePost(postId, getLoggedInUserId());
            return ResponseEntity.ok(message);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }
    
    @PostMapping("/{postId}/like")
    public ResponseEntity<Postdtls> likePost(@PathVariable("postId") Integer postId) {
        try {
            Postdtls post = postService.likePost(postId, getLoggedInUserId());
            return ResponseEntity.ok(post);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }
    
    @PostMapping("/{postId}/save")
    public ResponseEntity<Postdtls> savePost(@PathVariable("postId") Integer postId) {
        try {
            Postdtls post = postService.savePost(postId, getLoggedInUserId());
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
