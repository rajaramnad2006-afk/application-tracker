package com.careertrack.dto.analytics;

import com.careertrack.entity.ApplicationStatus;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public record ApplicationAnalyticsResponse(
        long totalApplications,
        long interviewCount,
        long offerCount,
        long rejectionCount,
        double responseRate,
        double interviewConversionRate,
        double offerConversionRate,
        Map<ApplicationStatus, Long> statusDistribution,
        List<TimeSeriesPoint> applicationsOverTime,
        double averageResponseTimeDays
) {
    public record TimeSeriesPoint(LocalDate date, long count) {
    }
}
