package com.careertrack.dto.application;

import com.careertrack.entity.ApplicationStatus;
import com.careertrack.entity.EmploymentType;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record UpdateApplicationRequest(
        @NotBlank(message = "Company name is required")
        @Size(min = 2, max = 150, message = "Company name must be between 2 and 150 characters")
        String company,

        @NotBlank(message = "Position is required")
        @Size(min = 2, max = 150, message = "Position must be between 2 and 150 characters")
        String position,

        @Size(max = 500, message = "Company website must not exceed 500 characters")
        String companyWebsite,

        @Size(max = 150, message = "Job location must not exceed 150 characters")
        String jobLocation,

        @NotNull(message = "Employment type is required")
        EmploymentType employmentType,

        @Size(max = 100, message = "Salary range must not exceed 100 characters")
        String salaryRange,

        @NotNull(message = "Application status is required")
        ApplicationStatus status,

        @NotNull(message = "Applied date is required")
        LocalDate appliedDate,

        @Size(max = 5000, message = "Notes must not exceed 5000 characters")
        String notes,

        @Size(max = 20000, message = "Job description must not exceed 20000 characters")
        String jobDescription,

        @Min(value = 0, message = "Match score must be at least 0")
        @Max(value = 100, message = "Match score must not exceed 100")
        Integer matchScore
) {
}
