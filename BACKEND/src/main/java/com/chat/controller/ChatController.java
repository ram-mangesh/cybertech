package com.chat.controller;

import com.chat.entity.Chatdtls;
import com.chat.service.Chatservice;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/chats")
@CrossOrigin
public class ChatController {
    
    private final Chatservice chatservice;
    
    public ChatController(Chatservice chatservice) {
        this.chatservice = chatservice;
    }
    
    @PostMapping
    public ResponseEntity<Chatdtls> createChat(@RequestBody Chatdtls chat) {
        try {
            Chatdtls createdChat = chatservice.createChat(chat);
            return ResponseEntity.status(HttpStatus.CREATED).body(createdChat);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }
    
    @GetMapping("/{chatId}")
    public ResponseEntity<Chatdtls> getChatById(@PathVariable("chatId") Integer chatId) {
        try {
            Chatdtls chat = chatservice.findChatById(chatId);
            return ResponseEntity.ok(chat);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }
    }
    
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Chatdtls>> getUserChats(@PathVariable("userId") Integer userId) {
        try {
            List<Chatdtls> chats = chatservice.findUserChat(userId);
            return ResponseEntity.ok(chats);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }
    
    @DeleteMapping("/{chatId}/{userId}")
    public ResponseEntity<String> deleteChat(@PathVariable("chatId") Integer chatId, @PathVariable("userId") Integer userId) {
        try {
            String message = chatservice.deleteChat(chatId, userId);
            return ResponseEntity.ok(message);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }
    
    @PostMapping("/single")
    public ResponseEntity<Chatdtls> createSingleChat(@RequestBody UserChatRequest req) {
        try {
            Chatdtls chat = chatservice.createSingleChat(req.getUserId1(), req.getUserId2());
            return ResponseEntity.ok(chat);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(null);
        }
    }

    public static class UserChatRequest {
        private Integer userId1;
        private Integer userId2;
        public Integer getUserId1() { return userId1; }
        public void setUserId1(Integer userId1) { this.userId1 = userId1; }
        public Integer getUserId2() { return userId2; }
        public void setUserId2(Integer userId2) { this.userId2 = userId2; }
    }
}
