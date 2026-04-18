package com.chat.entity;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "postdtls")
public class Postdtls {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(columnDefinition = "LONGTEXT")
    private String caption;
    
    @Column(columnDefinition = "LONGTEXT")
    private String image;
    
    @Column(columnDefinition = "LONGTEXT")
    private String video;
    
    private Long createdAt = System.currentTimeMillis();
    
    private Integer reelId;

    @ManyToOne
    @JoinColumn(name = "user_id")
    private Userdtls user;

    @OneToMany(cascade = CascadeType.ALL, mappedBy = "post")
    private List<Commentdtls> comments = new ArrayList<>();

    @ManyToMany(cascade = CascadeType.ALL, fetch = FetchType.EAGER)
    @JoinTable(
        name = "post_likes",
        joinColumns = @JoinColumn(name = "post_id"),
        inverseJoinColumns = @JoinColumn(name = "user_id")
    )
    private List<Userdtls> liked = new ArrayList<>();

    // No-args constructor
    public Postdtls() {
    }

    // All-args constructor
    public Postdtls(Integer id, String caption, String image, String video, Long createdAt,
                    Userdtls user, List<Commentdtls> comments, List<Userdtls> liked) {
        this.id = id;
        this.caption = caption;
        this.image = image;
        this.video = video;
        this.createdAt = createdAt;
        this.user = user;
        this.comments = comments;
        this.liked = liked;
    }

    // Getters and Setters

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public String getCaption() {
        return caption;
    }

    public void setCaption(String caption) {
        this.caption = caption;
    }

    public String getImage() {
        return image;
    }

    public void setImage(String image) {
        this.image = image;
    }

    public String getVideo() {
        return video;
    }

    public void setVideo(String video) {
        this.video = video;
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

    public Integer getReelId() {
        return reelId;
    }

    public void setReelId(Integer reelId) {
        this.reelId = reelId;
    }
}