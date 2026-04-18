package com.chat.controller;

import com.chat.config.JwtProvider;
import com.chat.entity.Userdtls;
import com.chat.service.Userservice;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@RestController
@RequestMapping("/api/users")
@CrossOrigin
public class UserController {
    
    private final Userservice userservice;
    private final JwtProvider jwtProvider;

    public UserController(Userservice userservice, JwtProvider jwtProvider) {
        this.userservice = userservice;
        this.jwtProvider = jwtProvider;
    }
    
    @GetMapping("/profile")
    public ResponseEntity<Userdtls> getCurrentUser(@RequestHeader("Authorization") String authHeader) {
        try {
            // Remove "Bearer "
            String token = authHeader.substring(7);

            // Extract email from JWT
            String email = jwtProvider.getEmailFromToken(token);

            Userdtls user = userservice.findUserByEmail(email);
            userservice.updateLastActive(user.getId()); // Update activity

            return ResponseEntity.ok(user);

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
    }

    @GetMapping("/logout")
    public ResponseEntity<String> logoutUser(@RequestHeader("Authorization") String authHeader) {
        try {
            String token = authHeader.substring(7);
            String email = jwtProvider.getEmailFromToken(token);
            Userdtls user = userservice.findUserByEmail(email);
            userservice.setOffline(user.getId());
            return ResponseEntity.ok("Logged out successfully");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @GetMapping("/{userId:\\d+}")
    @Transactional
    public ResponseEntity<Userdtls> getUserProfile(@PathVariable("userId") Integer userId) {
        try {
            Userdtls user = userservice.findUserById(userId);
            return ResponseEntity.ok(user);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }
    }
    
    @PutMapping("/{userId}")
    public ResponseEntity<Userdtls> updateUserProfile(@PathVariable("userId") Integer userId, @RequestBody Userdtls user) {
        try {
            Userdtls updatedUser = userservice.updateUser(user, userId);
            return ResponseEntity.ok(updatedUser);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }
    
    @PostMapping("/{userId}/follow/{targetUserId}")
    public ResponseEntity<Userdtls> followUser(@PathVariable("userId") Integer userId, @PathVariable("targetUserId") Integer targetUserId) {
        try {
            Userdtls user = userservice.followUser(userId, targetUserId);
            return ResponseEntity.ok(user);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }
    
    @DeleteMapping("/{userId}/follow/{targetUserId}")
    public ResponseEntity<Userdtls> unfollowUser(@PathVariable("userId") Integer userId, @PathVariable("targetUserId") Integer targetUserId) {
        try {
            Userdtls user = userservice.unfollowUser(userId, targetUserId);
            return ResponseEntity.ok(user);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }
    
    @GetMapping("/search")
    public ResponseEntity<List<Userdtls>> searchUser(@RequestParam("q") String q) {
        try {
            List<Userdtls> users = userservice.searchUser(q);
            return ResponseEntity.ok(users);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }
    
    @GetMapping
    public ResponseEntity<List<Userdtls>> getAllUsers() {
        try {
            List<Userdtls> users = userservice.getAllUsers();
            return ResponseEntity.ok(users);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }
    
    @GetMapping("/{userId}/feed")
    public ResponseEntity<List<com.chat.entity.Postdtls>> getFeed(@PathVariable("userId") Integer userId) {
        return ResponseEntity.ok(new java.util.ArrayList<>());
    }
    
    @GetMapping("/{userId}/followers")
    @Transactional
    public ResponseEntity<List<Userdtls>> getFollowers(@PathVariable("userId") Integer userId) {
        try {
            Userdtls user = userservice.findUserById(userId);
            List<Userdtls> followers = userservice.findAllUsersByIds(user.getFollowers());
            return ResponseEntity.ok(followers);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }
    
    @GetMapping("/{userId}/following")
    @Transactional
    public ResponseEntity<List<Userdtls>> getFollowing(@PathVariable("userId") Integer userId) {
        try {
            Userdtls user = userservice.findUserById(userId);
            List<Userdtls> following = userservice.findAllUsersByIds(user.getFollowing());
            return ResponseEntity.ok(following);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }
    
    @GetMapping("/{userId}/saved-posts")
    @Transactional
    public ResponseEntity<List<com.chat.entity.Postdtls>> getSavedPosts(@PathVariable("userId") Integer userId) {
        try {
            Userdtls user = userservice.findUserById(userId);
            // manually trigger initialization if needed
            user.getSavedPost().size();
            return ResponseEntity.ok(user.getSavedPost());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }
    
    @GetMapping("/{userId}/stories")
    public ResponseEntity<List<com.chat.entity.Storydtls>> getFollowingStories(@PathVariable("userId") Integer userId) {
        return ResponseEntity.ok(new java.util.ArrayList<>());
    }
    
}
