package com.careertrack.dto.ai;

import java.util.List;

public record ResumeMatchResponse(
        int matchScore,
        List<String> matchedSkills,
        List<String> missingKeywords,
        List<String> suggestions
) {
}
