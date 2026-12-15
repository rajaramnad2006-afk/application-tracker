package com.careertrack.service;

import com.careertrack.ai.AiResumeAnalyzerProvider;
import com.careertrack.ai.LocalKeywordMatchFallback;
import com.careertrack.dto.ai.ResumeMatchRequest;
import com.careertrack.dto.ai.ResumeMatchResponse;
import com.careertrack.entity.AiAnalysisHistory;
import com.careertrack.entity.Resume;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AiAnalysisService {

    private static final Logger log = LoggerFactory.getLogger(AiAnalysisService.class);

    private final ResumeService resumeService;
    private final AiResumeAnalyzerProvider aiProvider;
    private final LocalKeywordMatchFallback fallbackAnalyzer;
    private final com.careertrack.repository.AiAnalysisHistoryRepository historyRepository;

    public AiAnalysisService(
            ResumeService resumeService,
            AiResumeAnalyzerProvider aiProvider,
            LocalKeywordMatchFallback fallbackAnalyzer,
            com.careertrack.repository.AiAnalysisHistoryRepository historyRepository
    ) {
        this.resumeService = resumeService;
        this.aiProvider = aiProvider;
        this.fallbackAnalyzer = fallbackAnalyzer;
        this.historyRepository = historyRepository;
    }

    @Transactional
    public ResumeMatchResponse matchResume(Long userId, ResumeMatchRequest request) {
        Resume resume = resumeService.findOwnedResume(userId, request.resumeId());
        String resumeText = resume.getExtractedText();
        if (resumeText == null || resumeText.isBlank()) {
            throw new IllegalArgumentException("Resume has no extracted text to analyze");
        }

        ResumeMatchResponse result;
        try {
            result = aiProvider.analyze(resumeText, request.jobDescription());
        } catch (RuntimeException ex) {
            log.warn("AI provider failed ({}), using local keyword fallback", ex.getMessage());
            result = fallbackAnalyzer.analyze(resumeText, request.jobDescription());
        }

        AiAnalysisHistory history = new AiAnalysisHistory();
        history.setUser(resume.getUser());
        history.setResume(resume);
        history.setJobDescription(request.jobDescription());
        history.setMatchScore(result.matchScore());
        history.setMatchedSkills(String.join(", ", result.matchedSkills()));
        history.setMissingKeywords(String.join(", ", result.missingKeywords()));
        history.setSuggestions(String.join(" | ", result.suggestions()));
        historyRepository.save(history);

        return result;
    }
}
