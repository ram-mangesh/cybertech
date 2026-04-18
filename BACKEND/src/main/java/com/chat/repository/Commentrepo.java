package com.chat.repository;

import com.chat.entity.Commentdtls;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface Commentrepo extends JpaRepository<Commentdtls, Integer> {
    
    @Query("SELECT c FROM Commentdtls c WHERE c.post.id = :postId ORDER BY c.createdAt DESC")
    List<Commentdtls> findByPostId(@Param("postId") Integer postId);
}
