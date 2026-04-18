package com.chat.serviceimpl;

import com.chat.entity.Userdtls;
import com.chat.repository.Userrepo;
import com.chat.service.Userservice;
import com.chat.service.NotificationService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class UserserviceImpl implements Userservice {
    
    private final Userrepo userrepo;
    private final PasswordEncoder passwordEncoder;
    private final NotificationService notificationService;
    
    public UserserviceImpl(Userrepo userrepo, PasswordEncoder passwordEncoder, NotificationService notificationService) {
        this.userrepo = userrepo;
        this.passwordEncoder = passwordEncoder;
        this.notificationService = notificationService;
    }
    
    @Override
    public Userdtls registerUser(Userdtls user) {
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        return userrepo.save(user);
    }
    
    @Override
    public Userdtls findUserById(Integer userId) {
        return userrepo.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }
    
    @Override
    public Userdtls findUserByEmail(String email) {
        return userrepo.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }
    
    @Override
    public Userdtls updateUser(Userdtls user, Integer userId) {
        Userdtls existingUser = findUserById(userId);
        if (user.getFirstName() != null) existingUser.setFirstName(user.getFirstName());
        if (user.getLastName() != null) existingUser.setLastName(user.getLastName());
        if (user.getEmail() != null) existingUser.setEmail(user.getEmail());
        if (user.getBio() != null) existingUser.setBio(user.getBio());
        if (user.getProfileImage() != null) existingUser.setProfileImage(user.getProfileImage());
        return userrepo.save(existingUser);
    }
    
    @Override
    public String deleteUser(Integer userId) {
        userrepo.deleteById(userId);
        return "User deleted successfully";
    }
    
    @Override
    public Userdtls followUser(Integer userId, Integer followUserId) {
        Userdtls user = findUserById(userId);
        Userdtls followUser = findUserById(followUserId);

        if (!user.getFollowing().contains(followUserId)) {
            user.getFollowing().add(followUserId);
            
            // Trigger Notification
            notificationService.createNotification(
                user, 
                followUser, 
                "FOLLOW", 
                user.getFirstName() + " started following you", 
                userId
            );
        }
        if (!followUser.getFollowers().contains(userId)) {
            followUser.getFollowers().add(userId);
        }
        userrepo.save(followUser);
        return userrepo.save(user);
    }
    
    @Override
    public Userdtls unfollowUser(Integer userId, Integer unfollowUserId) {
        Userdtls user = findUserById(userId);
        user.getFollowing().remove(unfollowUserId);
        Userdtls unfollowUser = findUserById(unfollowUserId);
        unfollowUser.getFollowers().remove(userId);
        userrepo.save(unfollowUser);
        return userrepo.save(user);
    }
    
    @Override
    public List<Userdtls> searchUser(String query) {
        return userrepo.searchUser(query);
    }
    
    @Override
    public List<Userdtls> getAllUsers() {
        return userrepo.findAll();
    }

    @Override
    public void updateLastActive(Integer userId) {
        userrepo.findById(userId).ifPresent(user -> {
            user.setLastActive(System.currentTimeMillis());
            userrepo.save(user);
        });
    }

    @Override
    public void setOffline(Integer userId) {
        userrepo.findById(userId).ifPresent(user -> {
            user.setLastActive(0L); // Force offline
            userrepo.save(user);
        });
    }

    @Override
    public List<Userdtls> findAllUsersByIds(List<Integer> ids) {
        return userrepo.findAllById(ids);
    }
}
