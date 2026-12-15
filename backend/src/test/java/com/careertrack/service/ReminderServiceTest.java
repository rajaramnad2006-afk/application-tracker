package com.careertrack.service;

import com.careertrack.dto.reminder.CreateReminderRequest;
import com.careertrack.dto.reminder.ReminderResponse;
import com.careertrack.dto.reminder.UpdateReminderRequest;
import com.careertrack.entity.Reminder;
import com.careertrack.entity.User;
import com.careertrack.mapper.ReminderMapper;
import com.careertrack.repository.ReminderRepository;
import com.careertrack.repository.UserRepository;
import com.careertrack.scheduler.ReminderScheduler;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.access.AccessDeniedException;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ReminderServiceTest {

    @Mock
    private ReminderRepository reminderRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private ApplicationService applicationService;

    @Mock
    private ObjectProvider<JavaMailSender> mailSenderProvider;

    @Mock
    private JavaMailSender mailSender;

    private ReminderService reminderService;
    private User owner;

    @BeforeEach
    void setUp() {
        reminderService = new ReminderService(
                reminderRepository,
                userRepository,
                applicationService,
                new ReminderMapper()
        );
        owner = new User();
        owner.setId(1L);
        owner.setEmail("raja@example.com");
    }

    @Test
    void create_savesReminderForOwner() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(owner));
        when(reminderRepository.save(any(Reminder.class))).thenAnswer(invocation -> {
            Reminder saved = invocation.getArgument(0);
            saved.setId(5L);
            return saved;
        });

        Instant remindAt = Instant.now().plusSeconds(3600);
        ReminderResponse response = reminderService.create(
                1L,
                new CreateReminderRequest(null, "Follow up with recruiter", "Send polite email", remindAt)
        );

        assertThat(response.id()).isEqualTo(5L);
        assertThat(response.title()).isEqualTo("Follow up with recruiter");
        assertThat(response.completed()).isFalse();
    }

    @Test
    void update_throwsAccessDeniedForNonOwner() {
        User other = new User();
        other.setId(2L);
        Reminder existing = new Reminder();
        existing.setId(5L);
        existing.setUser(other);

        when(reminderRepository.findById(5L)).thenReturn(Optional.of(existing));

        assertThatThrownBy(() -> reminderService.update(
                1L,
                5L,
                new UpdateReminderRequest("Updated", null, Instant.now(), true)
        )).isInstanceOf(AccessDeniedException.class);
    }

    @Test
    void scheduler_sendsEmailOnceAndMarksSent() {
        Reminder due = new Reminder();
        due.setId(7L);
        due.setUser(owner);
        due.setTitle("Interview follow-up");
        due.setSent(false);
        due.setRemindAt(Instant.now().minusSeconds(60));

        when(reminderRepository.findByCompletedFalseAndSentFalseAndRemindAtLessThanEqual(any(Instant.class)))
                .thenReturn(List.of(due));
        when(mailSenderProvider.getIfAvailable()).thenReturn(mailSender);

        ReminderScheduler scheduler = new ReminderScheduler(reminderRepository, mailSenderProvider, "noreply@careertrack.ai");
        scheduler.sendDueReminders();

        assertThat(due.isSent()).isTrue();
        verify(mailSender, times(1)).send(any(SimpleMailMessage.class));
        verify(reminderRepository, times(1)).save(due);
    }
}
