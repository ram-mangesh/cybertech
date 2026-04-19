package com.chat.config;

import com.chat.entity.Userdtls;
import com.chat.repository.Userrepo;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

/**
 * Centralized authorization helper injected into controllers via @PreAuthorize SpEL.
 *
 * Usage in controller:
 *   @PreAuthorize("hasAuthority('ROLE_ADMIN') or @authz.isOwner(#userId)")
 *
 * This pattern is the industry standard — it combines role-based AND
 * ownership-based access control in a single, readable annotation.
 */
@Component("authz")
public class AuthorizationService {

    private final Userrepo userRepo;

    public AuthorizationService(Userrepo userRepo) {
        this.userRepo = userRepo;
    }

    /**
     * Returns the currently authenticated user's DB entity.
     * Throws if the SecurityContext has no authenticated principal.
     */
    public Userdtls getCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) {
            throw new RuntimeException("No authenticated user in context");
        }
        return userRepo.findByEmail(auth.getName())
                .orElseThrow(() -> new RuntimeException("Authenticated user not found in DB"));
    }

    /**
     * Returns true if the logged-in user's ID matches the given targetUserId.
     * Used for ownership checks — e.g., "can this user edit post X?"
     */
    public boolean isOwner(Integer targetUserId) {
        try {
            return getCurrentUser().getId().equals(targetUserId);
        } catch (Exception e) {
            return false;
        }
    }

    /**
     * Returns true if the logged-in user has the ROLE_ADMIN authority.
     * Reads from SecurityContext (which was populated from JWT claims by JwtValidator),
     * so no extra DB call is needed for basic admin checks.
     */
    public boolean isAdmin() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) return false;
        return auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals(AppRole.ROLE_ADMIN.authority()));
    }

    /**
     * Composite: returns true if the caller is the owner OR an ADMIN.
     * This is the most common authorization pattern in social applications.
     */
    public boolean isOwnerOrAdmin(Integer targetUserId) {
        return isOwner(targetUserId) || isAdmin();
    }
}
