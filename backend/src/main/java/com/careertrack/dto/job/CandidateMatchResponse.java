package com.careertrack.dto.job;

import java.time.Instant;
import java.util.List;

public record CandidateMatchResponse(
        Long candidateId,
        String candidateLabel,
        int matchScore,
        List<String> matchedSkills,
        List<String> missingKeywords,
        boolean shortlisted,
        Instant analyzedAt
) {
}
