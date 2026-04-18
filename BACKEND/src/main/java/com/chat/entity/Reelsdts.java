package com.chat.entity;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "reelsdts")
public class Reelsdts {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    private String title;
    
    @Column(columnDefinition = "LONGTEXT")
    private String video;
    
    private Long timestamp = System.currentTimeMillis();
    
    private Integer reshareCount = 0;

    @ManyToOne
    @JoinColumn(name = "user_id")
    private Userdtls user;

    @OneToMany(cascade = CascadeType.ALL, mappedBy = "reel")
    private List<Commentdtls> comments = new ArrayList<>();

    @ManyToMany(cascade = CascadeType.ALL, fetch = FetchType.EAGER)
    @JoinTable(
        name = "reel_likes",
        joinColumns = @JoinColumn(name = "reel_id"),
        inverseJoinColumns = @JoinColumn(name = "user_id")
    )
    private List<Userdtls> liked = new ArrayList<>();

    @ManyToMany(cascade = CascadeType.ALL, fetch = FetchType.EAGER)
    @JoinTable(
        name = "reel_reshares",
        joinColumns = @JoinColumn(name = "reel_id"),
        inverseJoinColumns = @JoinColumn(name = "user_id")
    )
    private List<Userdtls> resharedBy = new ArrayList<>();

    // No-args constructor
    public Reelsdts() {
    }

    // All-args constructor
    public Reelsdts(Integer id, String title, String video, Long timestamp, Userdtls user) {
        this.id = id;
        this.title = title;
        this.video = video;
        this.timestamp = timestamp;
        this.user = user;
    }

    // Getters and Setters

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getVideo() {
        return video;
    }

    public void setVideo(String video) {
        this.video = video;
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

    public List<Commentdtls> getComments() {
        return comments;
    }

    public void setComments(List<Commentdtls> comments) {
        this.comments = comments;
    }

    public List<Userdtls> getLiked() {
        return liked;
    }

    public void setLiked(List<Userdtls> liked) {
        this.liked = liked;
    }

    public Integer getReshareCount() {
        return reshareCount;
    }

    public void setReshareCount(Integer reshareCount) {
        this.reshareCount = reshareCount;
    }

    public List<Userdtls> getResharedBy() {
        return resharedBy;
    }

    public void setResharedBy(List<Userdtls> resharedBy) {
        this.resharedBy = resharedBy;
    }
}