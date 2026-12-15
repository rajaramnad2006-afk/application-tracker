package com.careertrack.service;

import com.careertrack.ai.AiResumeAnalyzerProvider;
import com.careertrack.ai.LocalKeywordMatchFallback;
import com.careertrack.dto.ai.ResumeMatchRequest;
import com.careertrack.dto.ai.ResumeMatchResponse;
import com.careertrack.entity.AiAnalysisHistory;
import com.careertrack.entity.Resume;
import com.careertrack.entity.User;
import com.careertrack.repository.AiAnalysisHistoryRepository;
import com.careertrack.util.SkillExtractor;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.access.AccessDeniedException;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AiAnalysisServiceTest {

    @Mock
    private ResumeService resumeService;

    @Mock
    private AiResumeAnalyzerProvider aiProvider;

    @Mock
    private AiAnalysisHistoryRepository historyRepository;

    private AiAnalysisService aiAnalysisService;
    private Resume resume;

    @BeforeEach
    void setUp() {
        aiAnalysisService = new AiAnalysisService(
                resumeService,
                aiProvider,
                new LocalKeywordMatchFallback(new SkillExtractor()),
                historyRepository
        );
        User user = new User();
        user.setId(1L);

        resume = new Resume();
        resume.setId(10L);
        resume.setUser(user);
        resume.setExtractedText("Experienced Java, Spring Boot, and MySQL developer.");
    }

    @Test
    void matchResume_returnsAiProviderResultAndSavesHistory() {
        when(resumeService.findOwnedResume(1L, 10L)).thenReturn(resume);
        ResumeMatchResponse aiResult = new ResumeMatchResponse(
                85,
                List.of("Java", "Spring Boot", "MySQL"),
                List.of("Docker"),
                List.of("Add Docker experience")
        );
        when(aiProvider.analyze(resume.getExtractedText(), "Need Java, Spring Boot, Docker")).thenReturn(aiResult);

        ResumeMatchResponse response = aiAnalysisService.matchResume(
                1L,
                new ResumeMatchRequest(10L, "Need Java, Spring Boot, Docker")
        );

        assertThat(response.matchScore()).isEqualTo(85);
        assertThat(response.matchedSkills()).containsExactly("Java", "Spring Boot", "MySQL");
        verify(historyRepository).save(any(AiAnalysisHistory.class));
    }

    @Test
    void matchResume_usesLocalFallbackWhenAiProviderFails() {
        when(resumeService.findOwnedResume(1L, 10L)).thenReturn(resume);
        when(aiProvider.analyze(any(), any())).thenThrow(new IllegalStateException("Gemini unavailable"));

        ResumeMatchResponse response = aiAnalysisService.matchResume(
                1L,
                new ResumeMatchRequest(10L, "Looking for Java, Spring Boot, Docker")
        );

        assertThat(response.matchScore()).isEqualTo(67);
        assertThat(response.matchedSkills()).contains("Java", "Spring Boot");
        assertThat(response.missingKeywords()).contains("Docker");
        verify(historyRepository).save(any(AiAnalysisHistory.class));
    }

    @Test
    void matchResume_throwsWhenUserDoesNotOwnResume() {
        when(resumeService.findOwnedResume(2L, 10L))
                .thenThrow(new AccessDeniedException("Forbidden"));

        assertThatThrownBy(() -> aiAnalysisService.matchResume(2L, new ResumeMatchRequest(10L, "Java")))
                .isInstanceOf(AccessDeniedException.class);
    }
}
