package com.careertrack.service;

import com.careertrack.dto.reminder.CreateReminderRequest;
import com.careertrack.dto.reminder.ReminderResponse;
import com.careertrack.dto.reminder.UpdateReminderRequest;
import com.careertrack.entity.JobApplication;
import com.careertrack.entity.Reminder;
import com.careertrack.entity.User;
import com.careertrack.exception.ResourceNotFoundException;
import com.careertrack.mapper.ReminderMapper;
import com.careertrack.repository.ReminderRepository;
import com.careertrack.repository.UserRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
public class ReminderService {

    private final ReminderRepository reminderRepository;
    private final UserRepository userRepository;
    private final ApplicationService applicationService;
    private final ReminderMapper reminderMapper;

    public ReminderService(
            ReminderRepository reminderRepository,
            UserRepository userRepository,
            ApplicationService applicationService,
            ReminderMapper reminderMapper
    ) {
        this.reminderRepository = reminderRepository;
        this.userRepository = userRepository;
        this.applicationService = applicationService;
        this.reminderMapper = reminderMapper;
    }

    @Transactional
    public ReminderResponse create(Long userId, CreateReminderRequest request) {
        User owner = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        JobApplication application = null;
        if (request.applicationId() != null) {
            application = applicationService.findOwnedApplication(userId, request.applicationId());
        }

        Reminder reminder = new Reminder();
        reminder.setUser(owner);
        reminder.setApplication(application);
        reminder.setTitle(request.title().trim());
        reminder.setDescription(trimToNull(request.description()));
        reminder.setRemindAt(request.remindAt());
        reminder.setCompleted(false);
        reminder.setSent(false);

        return reminderMapper.toResponse(reminderRepository.save(reminder));
    }

    @Transactional(readOnly = true)
    public List<ReminderResponse> listAll(Long userId) {
        return reminderRepository.findByUserIdOrderByRemindAtAsc(userId)
                .stream()
                .map(reminderMapper::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ReminderResponse> listUpcoming(Long userId) {
        return reminderRepository
                .findByUserIdAndCompletedFalseAndRemindAtAfterOrderByRemindAtAsc(userId, Instant.now())
                .stream()
                .map(reminderMapper::toResponse)
                .toList();
    }

    @Transactional
    public ReminderResponse update(Long userId, Long reminderId, UpdateReminderRequest request) {
        Reminder reminder = findOwnedReminder(userId, reminderId);
        reminder.setTitle(request.title().trim());
        reminder.setDescription(trimToNull(request.description()));
        reminder.setRemindAt(request.remindAt());
        reminder.setCompleted(request.completed());
        return reminderMapper.toResponse(reminderRepository.save(reminder));
    }

    @Transactional
    public void delete(Long userId, Long reminderId) {
        Reminder reminder = findOwnedReminder(userId, reminderId);
        reminderRepository.delete(reminder);
    }

    private Reminder findOwnedReminder(Long userId, Long reminderId) {
        Reminder reminder = reminderRepository.findById(reminderId)
                .orElseThrow(() -> new ResourceNotFoundException("Reminder not found"));
        if (!reminder.getUser().getId().equals(userId)) {
            throw new AccessDeniedException("You do not have permission to access this reminder");
        }
        return reminder;
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
