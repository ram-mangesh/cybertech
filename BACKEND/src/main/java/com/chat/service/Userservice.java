package com.chat.service;

import com.chat.entity.Userdtls;
import java.util.List;

public interface Userservice {
    
    Userdtls registerUser(Userdtls user);
    
    Userdtls findUserById(Integer userId);
    
    Userdtls findUserByEmail(String email);
    
    Userdtls updateUser(Userdtls user, Integer userId);
    
    String deleteUser(Integer userId);
    
    Userdtls followUser(Integer userId, Integer followUserId);
    
    Userdtls unfollowUser(Integer userId, Integer unfollowUserId);
    
    List<Userdtls> searchUser(String query);
    
    List<Userdtls> getAllUsers();
    
    void updateLastActive(Integer userId);
    
    void setOffline(Integer userId);

    List<Userdtls> findAllUsersByIds(List<Integer> ids);
}
