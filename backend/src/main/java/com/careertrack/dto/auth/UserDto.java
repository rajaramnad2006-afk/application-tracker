package com.careertrack.dto.auth;

import com.careertrack.entity.Role;
import com.careertrack.entity.User;
import com.careertrack.security.UserPrincipal;

public record UserDto(
        Long id,
        String fullName,
        String email,
        Role role
) {

    public static UserDto fromEntity(User user) {
        return new UserDto(user.getId(), user.getFullName(), user.getEmail(), user.getRole());
    }

    public static UserDto fromPrincipal(UserPrincipal principal) {
        return new UserDto(principal.getId(), principal.getFullName(), principal.getEmail(), principal.getRole());
    }
}
