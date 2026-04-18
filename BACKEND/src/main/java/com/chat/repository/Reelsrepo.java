package com.chat.repository;

import com.chat.entity.Reelsdts;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface Reelsrepo extends JpaRepository<Reelsdts, Integer> {
    
    @Query("SELECT r FROM Reelsdts r WHERE r.user.id = :userId ORDER BY r.timestamp DESC")
    List<Reelsdts> findByUserId(@Param("userId") Integer userId);
}
