package com.chat.repository;

import com.chat.entity.Postdtls;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface Postrepo extends JpaRepository<Postdtls, Integer> {
    
    @Query("SELECT p FROM Postdtls p WHERE p.user.id = :userId ORDER BY p.createdAt DESC")
    List<Postdtls> findPostByUserId(@Param("userId") Integer userId);
}
