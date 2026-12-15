package com.careertrack.entity;

import com.fasterxml.jackson.annotation.JsonCreator;

import java.util.Locale;

public enum EmploymentType {
    FULL_TIME,
    PART_TIME,
    CONTRACT,
    INTERNSHIP;

    @JsonCreator
    public static EmploymentType fromValue(String value) {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException("Employment type is required");
        }
        String normalized = value.trim()
                .toUpperCase(Locale.ROOT)
                .replace('-', '_')
                .replace(' ', '_');
        for (EmploymentType type : values()) {
            if (type.name().equals(normalized)) {
                return type;
            }
        }
        throw new IllegalArgumentException("Invalid employment type: " + value);
    }
}
