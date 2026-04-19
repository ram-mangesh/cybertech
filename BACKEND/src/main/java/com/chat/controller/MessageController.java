package com.chat.controller;

import com.chat.entity.Messdtls;
import com.chat.entity.Userdtls;
import com.chat.service.messservice;
import com.chat.service.Userservice;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import java.util.List;

@RestController
@RequestMapping("/api/messages")
@CrossOrigin
public class MessageController {
    
    private final messservice messservice;
    private final SimpMessagingTemplate messagingTemplate;
    private final Userservice userservice;
    
    public MessageController(messservice messservice, SimpMessagingTemplate messagingTemplate, Userservice userservice) {
        this.messservice = messservice;
        this.messagingTemplate = messagingTemplate;
        this.userservice = userservice;
    }
    
    private Integer getLoggedInUserId() throws Exception {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        Userdtls user = userservice.findUserByEmail(auth.getName());
        return user.getId();
    }
    
    @PostMapping
    public ResponseEntity<Messdtls> createMessage(@RequestBody Messdtls message) {
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            Userdtls user = userservice.findUserByEmail(auth.getName());
            message.setUser(user);
            Messdtls createdMessage = messservice.createMessage(message);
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
    
    @DeleteMapping("/{messageId}")
    public ResponseEntity<String> deleteMessage(@PathVariable("messageId") Integer messageId) {
        try {
            String message = messservice.deleteMessage(messageId, getLoggedInUserId());
            return ResponseEntity.ok(message);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    @DeleteMapping("/chat/{chatId}")
    public ResponseEntity<String> clearChat(@PathVariable("chatId") Integer chatId) {
        try {
            messservice.clearChatMessages(chatId, getLoggedInUserId());
            return ResponseEntity.ok("Chat cleared for you");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }
}
