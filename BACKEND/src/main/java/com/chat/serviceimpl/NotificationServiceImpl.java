package com.chat.serviceimpl;

import com.chat.entity.Notification;
import com.chat.entity.Userdtls;
import com.chat.repository.NotificationRepository;
import com.chat.service.NotificationService;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class NotificationServiceImpl implements NotificationService {

    private final NotificationRepository notificationRepository;

    public NotificationServiceImpl(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    @Override
    public Notification createNotification(Userdtls sender, Userdtls recipient, String type, String message, Integer targetId) {
        // Avoid self-notifications
        if (sender.getId().equals(recipient.getId())) {
            return null;
        }
        
        Notification notification = new Notification();
        notification.setSender(sender);
        notification.setRecipient(recipient);
        notification.setType(type);
        notification.setMessage(message);
        notification.setTargetId(targetId);
        return notificationRepository.save(notification);
    }

    @Override
    public List<Notification> getNotificationsByRecipientId(Integer recipientId) {
        return notificationRepository.findByRecipientIdOrderByTimestampDesc(recipientId);
    }

    @Override
    public void markAsRead(Integer notificationId) {
        notificationRepository.findById(notificationId).ifPresent(n -> {
            n.setRead(true);
            notificationRepository.save(n);
        });
    }
}
