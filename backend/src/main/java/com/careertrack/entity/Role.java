package com.careertrack.entity;

import com.fasterxml.jackson.annotation.JsonCreator;

import java.util.Locale;

public enum Role {
    CANDIDATE,
    RECRUITER;

    @JsonCreator
    public static Role fromValue(String value) {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException("Role is required");
        }
        String normalized = value.trim().toUpperCase(Locale.ROOT);
        for (Role role : values()) {
            if (role.name().equals(normalized)) {
                return role;
            }
        }
        throw new IllegalArgumentException("Invalid role: " + value + ". Allowed roles: CANDIDATE, RECRUITER");
    }
}
