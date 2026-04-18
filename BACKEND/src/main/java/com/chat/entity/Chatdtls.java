package com.chat.entity;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "chatdtls")
public class Chatdtls {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    private String chatName;
    private String chatImage;
    private Long timestamp = System.currentTimeMillis();

    @ElementCollection
    private List<Integer> deletedByUsers = new ArrayList<>();

    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
        name = "chat_users",
        joinColumns = @JoinColumn(name = "chat_id"),
        inverseJoinColumns = @JoinColumn(name = "user_id")
    )
    private List<Userdtls> user = new ArrayList<>();

    @OneToMany(cascade = CascadeType.ALL, mappedBy = "chat")
    private List<Messdtls> message = new ArrayList<>();

    // No-args constructor
    public Chatdtls() {
    }

    // All-args constructor
    public Chatdtls(Integer id, String chatName, String chatImage, Long timestamp,
                    List<Userdtls> user, List<Messdtls> message) {
        this.id = id;
        this.chatName = chatName;
        this.chatImage = chatImage;
        this.timestamp = timestamp;
        this.user = user;
        this.message = message;
    }

    // Getters and Setters

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public String getChatName() {
        return chatName;
    }

    public void setChatName(String chatName) {
        this.chatName = chatName;
    }

    public String getChatImage() {
        return chatImage;
    }

    public void setChatImage(String chatImage) {
        this.chatImage = chatImage;
    }

    public Long getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(Long timestamp) {
        this.timestamp = timestamp;
    }

    public List<Userdtls> getUser() {
        return user;
    }

    public void setUser(List<Userdtls> user) {
        this.user = user;
    }

    public List<Messdtls> getMessage() {
        return message;
    }

    public void setMessage(List<Messdtls> message) {
        this.message = message;
    }

    public List<Integer> getDeletedByUsers() {
        return deletedByUsers;
    }

    public void setDeletedByUsers(List<Integer> deletedByUsers) {
        this.deletedByUsers = deletedByUsers;
    }
}