package com.careertrack.service;

import com.careertrack.dto.analytics.ApplicationAnalyticsResponse;
import com.careertrack.entity.ApplicationStatus;
import com.careertrack.entity.JobApplication;
import com.careertrack.repository.ApplicationStatusHistoryRepository;
import com.careertrack.repository.JobApplicationRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AnalyticsServiceTest {

    @Mock
    private JobApplicationRepository applicationRepository;

    @Mock
    private ApplicationStatusHistoryRepository historyRepository;

    private AnalyticsService analyticsService;

    @BeforeEach
    void setUp() {
        analyticsService = new AnalyticsService(applicationRepository, historyRepository);
    }

    @Test
    void getCandidateAnalytics_returnsZeroMetricsWhenEmpty() {
        when(applicationRepository.findByUserId(1L)).thenReturn(List.of());

        ApplicationAnalyticsResponse result = analyticsService.getCandidateAnalytics(1L);

        assertThat(result.totalApplications()).isZero();
        assertThat(result.responseRate()).isZero();
        assertThat(result.applicationsOverTime()).isEmpty();
    }

    @Test
    void getCandidateAnalytics_computesCountsAndRates() {
        JobApplication app1 = app(1L, ApplicationStatus.APPLIED, LocalDate.of(2026, 12, 1));
        JobApplication app2 = app(2L, ApplicationStatus.INTERVIEW, LocalDate.of(2026, 12, 1));
        JobApplication app3 = app(3L, ApplicationStatus.OFFER, LocalDate.of(2026, 12, 2));
        JobApplication app4 = app(4L, ApplicationStatus.REJECTED, LocalDate.of(2026, 12, 3));

        when(applicationRepository.findByUserId(1L)).thenReturn(List.of(app1, app2, app3, app4));
        when(historyRepository.findByApplicationIdOrderByChangedAtDesc(2L)).thenReturn(List.of());
        when(historyRepository.findByApplicationIdOrderByChangedAtDesc(3L)).thenReturn(List.of());
        when(historyRepository.findByApplicationIdOrderByChangedAtDesc(4L)).thenReturn(List.of());

        ApplicationAnalyticsResponse result = analyticsService.getCandidateAnalytics(1L);

        assertThat(result.totalApplications()).isEqualTo(4);
        assertThat(result.interviewCount()).isEqualTo(1);
        assertThat(result.offerCount()).isEqualTo(1);
        assertThat(result.rejectionCount()).isEqualTo(1);
        assertThat(result.responseRate()).isEqualTo(75.0);
        assertThat(result.interviewConversionRate()).isEqualTo(50.0);
        assertThat(result.offerConversionRate()).isEqualTo(25.0);
        assertThat(result.applicationsOverTime()).hasSize(3);
    }

    private JobApplication app(Long id, ApplicationStatus status, LocalDate date) {
        JobApplication app = new JobApplication();
        app.setId(id);
        app.setStatus(status);
        app.setAppliedDate(date);
        return app;
    }
}
