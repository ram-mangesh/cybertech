package com.chat.controller;

import com.chat.entity.Messdtls;
import com.chat.service.messservice;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import java.util.List;

@RestController
@RequestMapping("/api/messages")
@CrossOrigin
public class MessageController {
    
    private final messservice messservice;
    private final SimpMessagingTemplate messagingTemplate;
    
    public MessageController(messservice messservice, SimpMessagingTemplate messagingTemplate) {
        this.messservice = messservice;
        this.messagingTemplate = messagingTemplate;
    }
    
    @PostMapping
    public ResponseEntity<Messdtls> createMessage(@RequestBody Messdtls message) {
        try {
            Messdtls createdMessage = messservice.createMessage(message);
            // Broadcast to all clients subscribed to this chat room
            if (createdMessage.getChat() != null) {
                messagingTemplate.convertAndSend("/topic/chat/" + createdMessage.getChat().getId(), createdMessage);
            }
            return ResponseEntity.status(HttpStatus.CREATED).body(createdMessage);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }
    
    @GetMapping("/chat/{chatId}")
    public ResponseEntity<List<Messdtls>> getChatMessages(@PathVariable("chatId") Integer chatId) {
        try {
            List<Messdtls> messages = messservice.findChatMessage(chatId);
            return ResponseEntity.ok(messages);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }
    
    @DeleteMapping("/{messageId}/{userId}")
    public ResponseEntity<String> deleteMessage(@PathVariable("messageId") Integer messageId, @PathVariable("userId") Integer userId) {
        try {
            String message = messservice.deleteMessage(messageId, userId);
            return ResponseEntity.ok(message);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    @DeleteMapping("/chat/{chatId}/{userId}")
    public ResponseEntity<String> clearChat(@PathVariable("chatId") Integer chatId, @PathVariable("userId") Integer userId) {
        try {
            messservice.clearChatMessages(chatId, userId);
            return ResponseEntity.ok("Chat cleared for you");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }
}
