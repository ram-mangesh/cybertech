package com.chat.repository;

import com.chat.entity.Chatdtls;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface Chatrepo extends JpaRepository<Chatdtls, Integer> {
    
    @Query("SELECT c FROM Chatdtls c JOIN c.user u WHERE u.id = :userId")
    List<Chatdtls> findChatByUserId(@Param("userId") Integer userId);
    
    @Query("SELECT c FROM Chatdtls c JOIN c.user u1 JOIN c.user u2 WHERE u1.id = :u1Id AND u2.id = :u2Id")
    Chatdtls findSingleChat(@Param("u1Id") Integer userId1, @Param("u2Id") Integer userId2);
}
