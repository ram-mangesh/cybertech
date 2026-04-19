package com.chat.config;

/**
 * Single source of truth for all role names.
 * Using an enum eliminates typos like "ROLE_ADMON" and
 * makes refactoring safe across the entire codebase.
 */
public enum AppRole {
    ROLE_USER,
    ROLE_ADMIN;

    /** Authority string expected by Spring Security's @PreAuthorize */
    public String authority() {
        return this.name(); // e.g. "ROLE_ADMIN"
    }
}
