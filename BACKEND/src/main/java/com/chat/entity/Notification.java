package com.chat.entity;

import jakarta.persistence.*;
@Entity
@Table(name = "notifications")
public class Notification {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ManyToOne(fetch = FetchType.EAGER)
    private Userdtls recipient;

    @ManyToOne(fetch = FetchType.EAGER)
    private Userdtls sender;

    private String type; // LIKE_POST, LIKE_REEL, COMMENT_POST, COMMENT_REEL, FOLLOW
    private String message;
    private Integer targetId; // Post ID or Reel ID
    private Long timestamp = System.currentTimeMillis();
    private boolean isRead = false;

    public Notification() {}

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public Userdtls getRecipient() {
        return recipient;
    }

    public void setRecipient(Userdtls recipient) {
        this.recipient = recipient;
    }

    public Userdtls getSender() {
        return sender;
    }

    public void setSender(Userdtls sender) {
        this.sender = sender;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public Integer getTargetId() {
        return targetId;
    }

    public void setTargetId(Integer targetId) {
        this.targetId = targetId;
    }

    public Long getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(Long timestamp) {
        this.timestamp = timestamp;
    }

    public boolean isRead() {
        return isRead;
    }

    public void setRead(boolean read) {
        isRead = read;
    }
}
