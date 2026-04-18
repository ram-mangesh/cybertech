package com.chat.repository;

import com.chat.entity.Messdtls;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

import org.springframework.transaction.annotation.Transactional;

@Repository
public interface Messrepo extends JpaRepository<Messdtls, Integer> {
    
    @Query("SELECT m FROM Messdtls m WHERE m.chat.id = :chatId ORDER BY m.timestamp ASC")
    List<Messdtls> findByChatId(@Param("chatId") Integer chatId);

    @Transactional
    void deleteByChatId(Integer chatId);
}
