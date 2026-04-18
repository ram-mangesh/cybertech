package com.chat.entity;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "messdtls")
public class Messdtls {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    private String content;
    
    @Column(columnDefinition = "LONGTEXT")
    private String image;
    
    private Long timestamp = System.currentTimeMillis();

    @ElementCollection
    private List<Integer> deletedByUsers = new ArrayList<>();

    @ManyToOne
    @JoinColumn(name = "user_id")
    private Userdtls user;

    @ManyToOne
    @JoinColumn(name = "chat_id")
    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    private Chatdtls chat;

    @ManyToOne
    @JoinColumn(name = "reel_id")
    private Reelsdts reel;

    @ManyToOne
    @JoinColumn(name = "post_id")
    private Postdtls post;

    // No-args constructor
    public Messdtls() {
    }

    // All-args constructor
    public Messdtls(Integer id, String content, String image, Long timestamp,
                    Userdtls user, Chatdtls chat) {
        this.id = id;
        this.content = content;
        this.image = image;
        this.timestamp = timestamp;
        this.user = user;
        this.chat = chat;
    }

    // Getters and Setters

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }

    public String getImage() {
        return image;
    }

    public void setImage(String image) {
        this.image = image;
    }

    public Long getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(Long timestamp) {
        this.timestamp = timestamp;
    }

    public Userdtls getUser() {
        return user;
    }

    public void setUser(Userdtls user) {
        this.user = user;
    }

    public Chatdtls getChat() {
        return chat;
    }

    public void setChat(Chatdtls chat) {
        this.chat = chat;
    }

    public List<Integer> getDeletedByUsers() {
        return deletedByUsers;
    }

    public void setDeletedByUsers(List<Integer> deletedByUsers) {
        this.deletedByUsers = deletedByUsers;
    }

    public Reelsdts getReel() {
        return reel;
    }

    public void setReel(Reelsdts reel) {
        this.reel = reel;
    }

    public Postdtls getPost() {
        return post;
    }

    public void setPost(Postdtls post) {
        this.post = post;
    }
}