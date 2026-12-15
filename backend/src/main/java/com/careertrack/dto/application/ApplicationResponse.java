package com.careertrack.dto.application;

import com.careertrack.entity.ApplicationStatus;
import com.careertrack.entity.EmploymentType;

import java.time.Instant;
import java.time.LocalDate;

public record ApplicationResponse(
        Long id,
        String company,
        String position,
        String companyWebsite,
        String jobLocation,
        EmploymentType employmentType,
        String salaryRange,
        ApplicationStatus status,
        LocalDate appliedDate,
        String notes,
        String jobDescription,
        Integer matchScore,
        Instant createdAt,
        Instant updatedAt
) {
}
