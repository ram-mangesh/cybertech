package com.chat.entity;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "commentdtls")
public class Commentdtls {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    private String content;
    private Long createdAt = System.currentTimeMillis();

    @ManyToOne
    @JoinColumn(name = "user_id")
    private Userdtls user;

    @ManyToOne
    @JoinColumn(name = "post_id")
    @com.fasterxml.jackson.annotation.JsonIgnore
    private Postdtls post;

    @ManyToOne
    @JoinColumn(name = "reel_id")
    @com.fasterxml.jackson.annotation.JsonIgnore
    private Reelsdts reel;

    @ManyToOne
    @JoinColumn(name = "story_id")
    @com.fasterxml.jackson.annotation.JsonIgnore
    private Storydtls story;

    @ManyToMany(cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @JoinTable(
        name = "comment_likes",
        joinColumns = @JoinColumn(name = "comment_id"),
        inverseJoinColumns = @JoinColumn(name = "user_id")
    )
    private List<Userdtls> liked = new ArrayList<>();

    // No-args constructor
    public Commentdtls() {
    }

    // All-args constructor
    public Commentdtls(Integer id, String content, Long createdAt,
                       Userdtls user, Postdtls post, List<Userdtls> liked) {
        this.id = id;
        this.content = content;
        this.createdAt = createdAt;
        this.user = user;
        this.post = post;
        this.liked = liked;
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

    public Long getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Long createdAt) {
        this.createdAt = createdAt;
    }

    public Userdtls getUser() {
        return user;
    }

    public void setUser(Userdtls user) {
        this.user = user;
    }

    public Postdtls getPost() {
        return post;
    }

    public void setPost(Postdtls post) {
        this.post = post;
    }

    public Reelsdts getReel() {
        return reel;
    }

    public void setReel(Reelsdts reel) {
        this.reel = reel;
    }

    public List<Userdtls> getLiked() {
        return liked;
    }

    public void setLiked(List<Userdtls> liked) {
        this.liked = liked;
    }

    public Storydtls getStory() {
        return story;
    }

    public void setStory(Storydtls story) {
        this.story = story;
    }
}