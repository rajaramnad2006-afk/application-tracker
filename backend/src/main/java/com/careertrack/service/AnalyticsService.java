package com.careertrack.service;

import com.careertrack.dto.analytics.ApplicationAnalyticsResponse;
import com.careertrack.entity.ApplicationStatus;
import com.careertrack.entity.ApplicationStatusHistory;
import com.careertrack.entity.JobApplication;
import com.careertrack.repository.ApplicationStatusHistoryRepository;
import com.careertrack.repository.JobApplicationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDate;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.stream.Collectors;

@Service
public class AnalyticsService {

    private final JobApplicationRepository applicationRepository;
    private final ApplicationStatusHistoryRepository historyRepository;

    public AnalyticsService(
            JobApplicationRepository applicationRepository,
            ApplicationStatusHistoryRepository historyRepository
    ) {
        this.applicationRepository = applicationRepository;
        this.historyRepository = historyRepository;
    }

    @Transactional(readOnly = true)
    public ApplicationAnalyticsResponse getCandidateAnalytics(Long userId) {
        List<JobApplication> applications = applicationRepository.findByUserId(userId);
        long total = applications.size();

        Map<ApplicationStatus, Long> distribution = new EnumMap<>(ApplicationStatus.class);
        for (ApplicationStatus status : ApplicationStatus.values()) {
            distribution.put(status, 0L);
        }
        for (JobApplication app : applications) {
            distribution.merge(app.getStatus(), 1L, Long::sum);
        }

        long interviewCount = distribution.getOrDefault(ApplicationStatus.INTERVIEW, 0L);
        long offerCount = distribution.getOrDefault(ApplicationStatus.OFFER, 0L);
        long rejectionCount = distribution.getOrDefault(ApplicationStatus.REJECTED, 0L);
        long respondedCount = total - distribution.getOrDefault(ApplicationStatus.APPLIED, 0L);

        double responseRate = percentage(respondedCount, total);
        double interviewConversionRate = percentage(interviewCount + offerCount, total);
        double offerConversionRate = percentage(offerCount, total);

        Map<LocalDate, Long> byDate = applications.stream()
                .collect(Collectors.groupingBy(JobApplication::getAppliedDate, TreeMap::new, Collectors.counting()));
        List<ApplicationAnalyticsResponse.TimeSeriesPoint> overTime = byDate.entrySet().stream()
                .map(entry -> new ApplicationAnalyticsResponse.TimeSeriesPoint(entry.getKey(), entry.getValue()))
                .toList();

        double avgResponseDays = calculateAverageResponseDays(applications);

        return new ApplicationAnalyticsResponse(
                total,
                interviewCount,
                offerCount,
                rejectionCount,
                responseRate,
                interviewConversionRate,
                offerConversionRate,
                distribution,
                overTime,
                avgResponseDays
        );
    }

    private double calculateAverageResponseDays(List<JobApplication> applications) {
        long totalDays = 0;
        long count = 0;
        for (JobApplication app : applications) {
            if (app.getStatus() == ApplicationStatus.APPLIED) {
                continue;
            }
            List<ApplicationStatusHistory> history = historyRepository.findByApplicationIdOrderByChangedAtDesc(app.getId());
            for (ApplicationStatusHistory entry : history) {
                if (entry.getOldStatus() == ApplicationStatus.APPLIED && entry.getNewStatus() != ApplicationStatus.APPLIED) {
                    long days = Math.max(0, Duration.between(
                            app.getAppliedDate().atStartOfDay(),
                            entry.getChangedAt().atZone(java.time.ZoneOffset.UTC).toLocalDateTime()
                    ).toDays());
                    totalDays += days;
                    count++;
                    break;
                }
            }
        }
        return count == 0 ? 0.0 : Math.round((totalDays * 100.0) / count) / 100.0;
    }

    private double percentage(long part, long total) {
        if (total == 0) {
            return 0.0;
        }
        return Math.round((part * 10000.0) / total) / 100.0;
    }
}
