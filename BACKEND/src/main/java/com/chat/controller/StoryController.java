package com.chat.controller;

import com.chat.entity.Storydtls;
import com.chat.service.Storyservice;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/stories")
@CrossOrigin
public class StoryController {
    
    private final Storyservice storyservice;
    
    public StoryController(Storyservice storyservice) {
        this.storyservice = storyservice;
    }
    
    @PostMapping
    public ResponseEntity<Storydtls> createStory(@RequestBody Storydtls story) {
        try {
            Storydtls createdStory = storyservice.createStory(story);
            return ResponseEntity.status(HttpStatus.CREATED).body(createdStory);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }
    
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Storydtls>> getUserStories(@PathVariable("userId") Integer userId) {
        try {
            List<Storydtls> stories = storyservice.findStoryByUserId(userId);
            return ResponseEntity.ok(stories);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }
    
    @GetMapping("/feed/{userId}")
    public ResponseEntity<List<Storydtls>> getStoryFeed(@PathVariable("userId") Integer userId) {
        try {
            List<Storydtls> stories = storyservice.findStoryFeed(userId);
            return ResponseEntity.ok(stories);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }

    @DeleteMapping("/{storyId}/{userId}")
    public ResponseEntity<String> deleteStory(@PathVariable("storyId") Integer storyId, @PathVariable("userId") Integer userId) {
        try {
            String message = storyservice.deleteStory(storyId, userId);
            return ResponseEntity.ok(message);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    @PutMapping("/{storyId}/view/{userId}")
    public ResponseEntity<Storydtls> markAsViewed(@PathVariable("storyId") Integer storyId, @PathVariable("userId") Integer userId) {
        try {
            Storydtls story = storyservice.markStoryAsViewed(storyId, userId);
            return ResponseEntity.ok(story);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }

    @PostMapping("/{storyId}/comment")
    public ResponseEntity<com.chat.entity.Commentdtls> addComment(@PathVariable("storyId") Integer storyId, @RequestBody com.chat.entity.Commentdtls comment) {
        try {
            com.chat.entity.Commentdtls savedComment = storyservice.addCommentToStory(storyId, comment);
            return ResponseEntity.status(HttpStatus.CREATED).body(savedComment);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }

    @GetMapping("/{storyId}/viewers")
    public ResponseEntity<List<com.chat.entity.Userdtls>> getStoryViewers(@PathVariable("storyId") Integer storyId) {
        try {
            List<com.chat.entity.Userdtls> viewers = storyservice.getStoryViewers(storyId);
            return ResponseEntity.ok(viewers);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }

    @PutMapping("/{storyId}/like/{userId}")
    public ResponseEntity<Storydtls> likeStory(@PathVariable("storyId") Integer storyId, @PathVariable("userId") Integer userId) {
        try {
            Storydtls story = storyservice.likeStory(storyId, userId);
            return ResponseEntity.ok(story);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }
}
