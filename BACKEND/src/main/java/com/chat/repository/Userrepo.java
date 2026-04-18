package com.chat.repository;

import com.chat.entity.Userdtls;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface Userrepo extends JpaRepository<Userdtls, Integer> {
    
    Optional<Userdtls> findByEmail(String email);
    
    @Query("SELECT u FROM Userdtls u WHERE u.firstName LIKE %:query% OR u.lastName LIKE %:query% OR u.email LIKE %:query%")
    List<Userdtls> searchUser(@Param("query") String query);
}
