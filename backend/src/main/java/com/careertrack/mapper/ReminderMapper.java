package com.careertrack.mapper;

import com.careertrack.dto.reminder.ReminderResponse;
import com.careertrack.entity.Reminder;
import org.springframework.stereotype.Component;

@Component
public class ReminderMapper {

    public ReminderResponse toResponse(Reminder reminder) {
        return new ReminderResponse(
                reminder.getId(),
                reminder.getApplication() != null ? reminder.getApplication().getId() : null,
                reminder.getTitle(),
                reminder.getDescription(),
                reminder.getRemindAt(),
                reminder.isCompleted(),
                reminder.isSent(),
                reminder.getCreatedAt()
        );
    }
}
