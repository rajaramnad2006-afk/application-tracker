package com.careertrack.entity;

import com.fasterxml.jackson.annotation.JsonCreator;

import java.util.Locale;

public enum ApplicationStatus {
    APPLIED,
    UNDER_REVIEW,
    INTERVIEW,
    OFFER,
    REJECTED;

    @JsonCreator
    public static ApplicationStatus fromValue(String value) {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException("Application status is required");
        }
        String normalized = value.trim()
                .toUpperCase(Locale.ROOT)
                .replace('-', '_')
                .replace(' ', '_');
        for (ApplicationStatus status : values()) {
            if (status.name().equals(normalized)) {
                return status;
            }
        }
        throw new IllegalArgumentException("Invalid application status: " + value);
    }
}
