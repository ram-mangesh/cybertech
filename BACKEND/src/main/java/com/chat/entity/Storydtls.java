package com.chat.entity;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "storydtls")
public class Storydtls {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;
    
    @Column(columnDefinition = "LONGTEXT")
    private String image;
    
    private String caption;
    private Long timestamp = System.currentTimeMillis();
    
    @ManyToOne
    @JoinColumn(name = "user_id")
    private Userdtls user;

    @ElementCollection
    private List<Integer> viewedBy = new ArrayList<>();

    @ElementCollection
    private List<Integer> likedBy = new ArrayList<>();

    @OneToMany(cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Commentdtls> storyComments = new ArrayList<>();

    public Storydtls() {}

    public Storydtls(Integer id, String image, String caption, Long timestamp, Userdtls user, List<Integer> viewedBy, List<Integer> likedBy, List<Commentdtls> storyComments) {
        this.id = id;
        this.image = image;
        this.caption = caption;
        this.timestamp = timestamp;
        this.user = user;
        this.viewedBy = viewedBy;
        this.likedBy = likedBy;
        this.storyComments = storyComments;
    }

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public String getImage() { return image; }
    public void setImage(String image) { this.image = image; }

    public String getCaption() { return caption; }
    public void setCaption(String caption) { this.caption = caption; }

    public Long getTimestamp() { return timestamp; }
    public void setTimestamp(Long timestamp) { this.timestamp = timestamp; }

    public Userdtls getUser() { return user; }
    public void setUser(Userdtls user) { this.user = user; }

    public List<Integer> getViewedBy() { return viewedBy; }
    public void setViewedBy(List<Integer> viewedBy) { this.viewedBy = viewedBy; }

    public List<Integer> getLikedBy() { return likedBy; }
    public void setLikedBy(List<Integer> likedBy) { this.likedBy = likedBy; }

    public List<Commentdtls> getStoryComments() { return storyComments; }
    public void setStoryComments(List<Commentdtls> storyComments) { this.storyComments = storyComments; }
}
