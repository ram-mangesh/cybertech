package com.chat.service;

import com.chat.entity.Notification;
import com.chat.entity.Userdtls;
import java.util.List;

public interface NotificationService {
    Notification createNotification(Userdtls sender, Userdtls recipient, String type, String message, Integer targetId);
    List<Notification> getNotificationsByRecipientId(Integer recipientId);
    void markAsRead(Integer notificationId);
}
