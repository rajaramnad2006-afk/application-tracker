package com.careertrack.dto.reminder;

import java.time.Instant;

public record ReminderResponse(
        Long id,
        Long applicationId,
        String title,
        String description,
        Instant remindAt,
        boolean completed,
        boolean sent,
        Instant createdAt
) {
}
