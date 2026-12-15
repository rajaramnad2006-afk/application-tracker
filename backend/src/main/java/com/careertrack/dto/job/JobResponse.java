package com.careertrack.dto.job;

import com.careertrack.entity.EmploymentType;
import com.careertrack.entity.Job;
import com.careertrack.entity.JobStatus;

import java.time.Instant;

public record JobResponse(
        Long id,
        String title,
        String company,
        String description,
        String location,
        EmploymentType employmentType,
        String salaryRange,
        String requiredSkills,
        String experienceLevel,
        JobStatus status,
        Instant createdAt
) {
    public static JobResponse from(Job job) {
        return new JobResponse(
                job.getId(),
                job.getTitle(),
                job.getCompany(),
                job.getDescription(),
                job.getLocation(),
                job.getEmploymentType(),
                job.getSalaryRange(),
                job.getRequiredSkills(),
                job.getExperienceLevel(),
                job.getStatus(),
                job.getCreatedAt()
        );
    }
}
