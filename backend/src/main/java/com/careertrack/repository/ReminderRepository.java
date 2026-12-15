package com.careertrack.repository;

import com.careertrack.entity.Reminder;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;
import java.util.List;

public interface ReminderRepository extends JpaRepository<Reminder, Long> {
    List<Reminder> findByUserIdOrderByRemindAtAsc(Long userId);
    List<Reminder> findByUserIdAndCompletedFalseAndRemindAtAfterOrderByRemindAtAsc(Long userId, Instant now);
    List<Reminder> findByCompletedFalseAndSentFalseAndRemindAtLessThanEqual(Instant now);
}
