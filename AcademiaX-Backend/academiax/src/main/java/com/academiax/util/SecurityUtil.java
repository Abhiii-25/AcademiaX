package com.academiax.util;

import com.academiax.security.UserPrincipal;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

/**
 * Helper to fetch the currently authenticated user's details anywhere
 * in the service layer, used to enforce ownership-based access rules
 * (e.g. a Faculty member only accessing their own assigned courses).
 */
@Component
public class SecurityUtil {

    public UserPrincipal getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof UserPrincipal)) {
            throw new IllegalStateException("No authenticated user found in security context");
        }
        return (UserPrincipal) authentication.getPrincipal();
    }

    public Long getCurrentUserId() {
        return getCurrentUser().getId();
    }

    public String getCurrentUserRole() {
        return getCurrentUser().getRole();
    }

    public boolean isAdmin() {
        return "ROLE_ADMIN".equals(getCurrentUserRole());
    }

    public boolean isFaculty() {
        return "ROLE_FACULTY".equals(getCurrentUserRole());
    }

    public boolean isStudent() {
        return "ROLE_STUDENT".equals(getCurrentUserRole());
    }
}
