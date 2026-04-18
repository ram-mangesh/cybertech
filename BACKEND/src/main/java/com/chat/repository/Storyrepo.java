package com.chat.repository;

import com.chat.entity.Storydtls;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface Storyrepo extends JpaRepository<Storydtls, Integer> {
    
    @Query("SELECT s FROM Storydtls s WHERE s.timestamp > :since")
    List<Storydtls> findRecentStories(@Param("since") Long since);

    @Query("SELECT s FROM Storydtls s WHERE s.user.id = :userId ORDER BY s.timestamp DESC")
    List<Storydtls> findByUserId(@Param("userId") Integer userId);
    
    @Query("SELECT s FROM Storydtls s WHERE s.user.id IN :userIds AND s.timestamp > :since ORDER BY s.timestamp DESC")
    List<Storydtls> findStoryFeed(@Param("userIds") List<Integer> userIds, @Param("since") Long since);
}
