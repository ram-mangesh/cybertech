package com.chat.controller;

import com.chat.config.JwtProvider;
import com.chat.entity.Userdtls;
import com.chat.service.Userservice;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.transaction.annotation.Transactional;
import com.chat.config.AppRole;
import com.chat.config.AuthorizationService;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@CrossOrigin
public class UserController {

    private final Userservice userservice;
    private final JwtProvider jwtProvider;
    private final AuthorizationService authz;

    public UserController(Userservice userservice, JwtProvider jwtProvider, AuthorizationService authz) {
        this.userservice = userservice;
        this.jwtProvider = jwtProvider;
        this.authz = authz;
    }

    private Integer getLoggedInUserId(String authHeader) throws Exception {
        String email = jwtProvider.getEmailFromToken(authHeader.substring(7));
        return userservice.findUserByEmail(email).getId();
    }

    // ── Authenticated user self-profile ──────────────────────────────────────

    @GetMapping("/profile")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Userdtls> getCurrentUser(@RequestHeader("Authorization") String authHeader) {
        try {
            String email = jwtProvider.getEmailFromToken(authHeader.substring(7));
            Userdtls user = userservice.findUserByEmail(email);
            userservice.updateLastActive(user.getId());
            return ResponseEntity.ok(user);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
    }

    @PutMapping("/profile")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Userdtls> updateUserProfile(@RequestBody Userdtls userUpdates,
                                                      @RequestHeader("Authorization") String authHeader) {
        try {
            Integer loggedInId = getLoggedInUserId(authHeader);
            Userdtls updatedUser = userservice.updateUser(userUpdates, loggedInId);
            return ResponseEntity.ok(updatedUser);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }

    // ── Public / Authenticated reads ─────────────────────────────────────────

    @GetMapping("/{userId:\\d+}")
    @Transactional
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Userdtls> getUserProfile(@PathVariable Integer userId) {
        try {
            return ResponseEntity.ok(userservice.findUserById(userId));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }
    }

    @GetMapping("/search")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<Userdtls>> searchUser(@RequestParam("q") String q) {
        try {
            return ResponseEntity.ok(userservice.searchUser(q));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }

    // ── ADMIN-only endpoints ──────────────────────────────────────────────────

    // Only ADMIN can list all users
    @GetMapping
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<List<Userdtls>> getAllUsers() {
        try {
            return ResponseEntity.ok(userservice.getAllUsers());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }

    // Only ADMIN can hard-delete any user account
    @DeleteMapping("/{userId}")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<String> deleteUser(@PathVariable Integer userId) {
        try {
            // Extra guard: ADMINs cannot delete themselves via this endpoint (accidental lockout prevention)
            if (authz.isOwner(userId)) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body("Admins cannot delete their own account via this API");
            }
            return ResponseEntity.ok(userservice.deleteUser(userId));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }

    // Only ADMIN can change roles — with privilege escalation guards
    @PutMapping("/{userId}/role")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<Userdtls> updateUserRole(@PathVariable Integer userId,
                                                   @RequestParam String role) {
        try {
            // Guard 1: Only allow valid enum values — rejects arbitrary strings
            AppRole parsedRole;
            try {
                parsedRole = AppRole.valueOf(role);
            } catch (IllegalArgumentException e) {
                return ResponseEntity.badRequest().build();
            }

            // Guard 2: Prevent self-demotion (ADMIN accidentally removing own admin rights)
            if (authz.isOwner(userId) && parsedRole == AppRole.ROLE_USER) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(null); // Admins cannot demote themselves
            }

            Userdtls user = userservice.findUserById(userId);
            
            // Guard 3: Prevent "Admin Wars" (Admin demoting another Admin)
            if (AppRole.ROLE_ADMIN.authority().equals(user.getRole())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(null); // Cannot modify the role of an existing ADMIN
            }

            user.setRole(parsedRole.authority());
            return ResponseEntity.ok(userservice.updateUser(user, userId));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }

    // ── Social actions (USER + ADMIN) ─────────────────────────────────────────

    @PostMapping("/follow/{targetUserId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Userdtls> followUser(@PathVariable Integer targetUserId,
                                               @RequestHeader("Authorization") String authHeader) {
        try {
            return ResponseEntity.ok(userservice.followUser(getLoggedInUserId(authHeader), targetUserId));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }

    @DeleteMapping("/follow/{targetUserId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Userdtls> unfollowUser(@PathVariable Integer targetUserId,
                                                 @RequestHeader("Authorization") String authHeader) {
        try {
            return ResponseEntity.ok(userservice.unfollowUser(getLoggedInUserId(authHeader), targetUserId));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }

    // ── Feed / collections ────────────────────────────────────────────────────

    @GetMapping("/{userId}/feed")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<com.chat.entity.Postdtls>> getFeed(@PathVariable Integer userId) {
        return ResponseEntity.ok(new java.util.ArrayList<>());
    }

    @GetMapping("/{userId}/followers")
    @Transactional
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<Userdtls>> getFollowers(@PathVariable Integer userId) {
        try {
            Userdtls user = userservice.findUserById(userId);
            return ResponseEntity.ok(userservice.findAllUsersByIds(user.getFollowers()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }

    @GetMapping("/{userId}/following")
    @Transactional
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<Userdtls>> getFollowing(@PathVariable Integer userId) {
        try {
            Userdtls user = userservice.findUserById(userId);
            return ResponseEntity.ok(userservice.findAllUsersByIds(user.getFollowing()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }

    @GetMapping("/{userId}/saved-posts")
    @Transactional
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<com.chat.entity.Postdtls>> getSavedPosts(@PathVariable Integer userId) {
        try {
            Userdtls user = userservice.findUserById(userId);
            user.getSavedPost().size();
            return ResponseEntity.ok(user.getSavedPost());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }

    @GetMapping("/{userId}/stories")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<com.chat.entity.Storydtls>> getFollowingStories(@PathVariable Integer userId) {
        return ResponseEntity.ok(new java.util.ArrayList<>());
    }
}
