package com.chat.controller;

import com.chat.entity.Commentdtls;
import com.chat.service.CommentService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/comments")
@CrossOrigin
public class CommentController {
    
    private final CommentService commentService;
    
    public CommentController(CommentService commentService) {
        this.commentService = commentService;
    }
    
    @PostMapping
    public ResponseEntity<Commentdtls> createComment(@RequestBody Commentdtls comment) {
        try {
            Commentdtls createdComment = commentService.createComment(comment);
            return ResponseEntity.status(HttpStatus.CREATED).body(createdComment);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }
    
    @GetMapping("/post/{postId}")
    public ResponseEntity<List<Commentdtls>> getCommentsByPost(@PathVariable("postId") Integer postId) {
        try {
            List<Commentdtls> comments = commentService.findCommentByPostId(postId);
            return ResponseEntity.ok(comments);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }
    
    @DeleteMapping("/{commentId}/{userId}")
    public ResponseEntity<String> deleteComment(@PathVariable("commentId") Integer commentId, @PathVariable("userId") Integer userId) {
        try {
            String message = commentService.deleteComment(commentId, userId);
            return ResponseEntity.ok(message);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }
    
    @PostMapping("/{commentId}/like/{userId}")
    public ResponseEntity<Commentdtls> likeComment(@PathVariable("commentId") Integer commentId, @PathVariable("userId") Integer userId) {
        try {
            Commentdtls comment = commentService.likeComment(commentId, userId);
            return ResponseEntity.ok(comment);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }
    @PutMapping("/{commentId}")
    public ResponseEntity<Commentdtls> updateComment(@PathVariable("commentId") Integer commentId, @RequestBody Commentdtls comment) {
        return ResponseEntity.ok(comment);
    }
}
