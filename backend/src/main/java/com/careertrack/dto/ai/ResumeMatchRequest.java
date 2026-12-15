package com.careertrack.dto.ai;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ResumeMatchRequest(
        @NotNull(message = "Resume ID is required")
        Long resumeId,

        @NotBlank(message = "Job description is required")
        @Size(max = 20000, message = "Job description is too long")
        String jobDescription
) {
}
