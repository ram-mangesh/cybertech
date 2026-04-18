package com.chat.controller;

import com.chat.entity.Reelsdts;
import com.chat.service.Reelsservice;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/reels")
@CrossOrigin
public class ReelController {
    
    private final Reelsservice reelsservice;
    
    public ReelController(Reelsservice reelsservice) {
        this.reelsservice = reelsservice;
    }
    
    @PostMapping
    public ResponseEntity<Reelsdts> createReel(@RequestBody Reelsdts reel) {
        try {
            Reelsdts createdReel = reelsservice.createReel(reel);
            return ResponseEntity.status(HttpStatus.CREATED).body(createdReel);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }
    
    @GetMapping
    public ResponseEntity<List<Reelsdts>> getAllReels() {
        try {
            List<Reelsdts> reels = reelsservice.findAllReels();
            return ResponseEntity.ok(reels);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }
    
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Reelsdts>> getUserReels(@PathVariable("userId") Integer userId) {
        try {
            List<Reelsdts> reels = reelsservice.findUserReels(userId);
            return ResponseEntity.ok(reels);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }
    
    @DeleteMapping("/{reelId}/{userId}")
    public ResponseEntity<String> deleteReel(@PathVariable("reelId") Integer reelId, @PathVariable("userId") Integer userId) {
        try {
            String message = reelsservice.deleteReel(reelId, userId);
            return ResponseEntity.ok(message);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }
    @PostMapping("/{reelId}/like/{userId}")
    public ResponseEntity<Reelsdts> likeReel(@PathVariable("reelId") Integer reelId, @PathVariable("userId") Integer userId) {
        try {
            Reelsdts reel = reelsservice.likeReel(reelId, userId);
            return ResponseEntity.ok(reel);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }
    
    @PostMapping("/{reelId}/comments/{userId}")
    public ResponseEntity<com.chat.entity.Commentdtls> commentOnReel(@PathVariable("reelId") Integer reelId, @PathVariable("userId") Integer userId, @RequestBody com.chat.entity.Commentdtls comment) {
        try {
            com.chat.entity.Commentdtls savedComment = reelsservice.commentOnReel(reelId, userId, comment);
            return ResponseEntity.status(HttpStatus.CREATED).body(savedComment);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }
    @PostMapping("/{reelId}/reshare/{userId}")
    public ResponseEntity<Reelsdts> reshareReel(@PathVariable("reelId") Integer reelId, @PathVariable("userId") Integer userId) {
        try {
            Reelsdts reel = reelsservice.reshareReel(reelId, userId);
            return ResponseEntity.ok(reel);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }

    @PostMapping("/{reelId}/unreshare/{userId}")
    public ResponseEntity<Reelsdts> unreshareReel(@PathVariable("reelId") Integer reelId, @PathVariable("userId") Integer userId) {
        try {
            Reelsdts reel = reelsservice.unreshareReel(reelId, userId);
            return ResponseEntity.ok(reel);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }
}
