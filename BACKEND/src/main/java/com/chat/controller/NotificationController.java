package com.chat.controller;

import com.chat.entity.Notification;
import com.chat.service.NotificationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/notifications")
@CrossOrigin
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Notification>> getNotifications(@PathVariable("userId") Integer userId) {
        return ResponseEntity.ok(notificationService.getNotificationsByRecipientId(userId));
    }

    @PutMapping("/{id}/read")
    public ResponseEntity<Void> markAsRead(@PathVariable("id") Integer id) {
        notificationService.markAsRead(id);
        return ResponseEntity.ok().build();
    }
}
