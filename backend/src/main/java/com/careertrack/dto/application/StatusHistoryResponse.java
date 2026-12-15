package com.careertrack.dto.application;

import com.careertrack.entity.ApplicationStatus;

import java.time.Instant;

public record StatusHistoryResponse(
        Long id,
        Long applicationId,
        ApplicationStatus oldStatus,
        ApplicationStatus newStatus,
        Long changedByUserId,
        String changedByName,
        Instant changedAt
) {
}
