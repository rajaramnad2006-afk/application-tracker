package com.careertrack.dto.resume;

import com.careertrack.entity.ProcessingStatus;

import java.time.Instant;
import java.util.List;

public record ResumeResponse(
        Long id,
        String originalFilename,
        ProcessingStatus processingStatus,
        List<String> parsedSkills,
        Instant uploadedAt
) {
}
