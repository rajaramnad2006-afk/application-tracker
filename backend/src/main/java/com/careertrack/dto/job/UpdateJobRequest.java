package com.careertrack.dto.job;

import com.careertrack.entity.EmploymentType;
import com.careertrack.entity.JobStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record UpdateJobRequest(
        @NotBlank(message = "Title is required") @Size(max = 150) String title,
        @NotBlank(message = "Company is required") @Size(max = 150) String company,
        @NotBlank(message = "Description is required") String description,
        @Size(max = 150) String location,
        @NotNull(message = "Employment type is required") EmploymentType employmentType,
        @Size(max = 100) String salaryRange,
        String requiredSkills,
        @Size(max = 80) String experienceLevel,
        @NotNull(message = "Status is required") JobStatus status
) {
}
