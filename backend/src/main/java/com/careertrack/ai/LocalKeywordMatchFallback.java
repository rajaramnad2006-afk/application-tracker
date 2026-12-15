package com.careertrack.ai;

import com.careertrack.dto.ai.ResumeMatchResponse;
import com.careertrack.util.SkillExtractor;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class LocalKeywordMatchFallback {

    private final SkillExtractor skillExtractor;

    public LocalKeywordMatchFallback(SkillExtractor skillExtractor) {
        this.skillExtractor = skillExtractor;
    }

    public ResumeMatchResponse analyze(String resumeText, String jobDescription) {
        List<String> resumeSkills = skillExtractor.extractSkills(resumeText);
        List<String> jdSkills = skillExtractor.extractSkills(jobDescription);

        List<String> matched = jdSkills.stream()
                .filter(resumeSkills::contains)
                .toList();
        List<String> missing = jdSkills.stream()
                .filter(skill -> !resumeSkills.contains(skill))
                .toList();

        int score = jdSkills.isEmpty()
                ? (resumeSkills.isEmpty() ? 50 : 70)
                : (int) Math.round((matched.size() * 100.0) / jdSkills.size());

        List<String> suggestions = missing.isEmpty()
                ? List.of("Your resume covers the key technical skills mentioned in the job description.")
                : List.of("Consider highlighting relevant experience with: " + String.join(", ", missing) + ".");

        return new ResumeMatchResponse(score, matched, missing, suggestions);
    }
}
