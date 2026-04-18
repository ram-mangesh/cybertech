package com.chat.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "storydtls")
@Data
@AllArgsConstructor
@NoArgsConstructor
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
    private java.util.List<Integer> viewedBy = new java.util.ArrayList<>();

    @ElementCollection
    private java.util.List<Integer> likedBy = new java.util.ArrayList<>();

    @OneToMany(cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private java.util.List<Commentdtls> storyComments = new java.util.ArrayList<>();
}
