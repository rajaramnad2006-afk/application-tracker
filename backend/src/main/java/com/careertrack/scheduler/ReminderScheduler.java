package com.careertrack.scheduler;

import com.careertrack.entity.Reminder;
import com.careertrack.repository.ReminderRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Component
public class ReminderScheduler {

    private static final Logger log = LoggerFactory.getLogger(ReminderScheduler.class);

    private final ReminderRepository reminderRepository;
    private final ObjectProvider<JavaMailSender> mailSenderProvider;
    private final String fromAddress;

    public ReminderScheduler(
            ReminderRepository reminderRepository,
            ObjectProvider<JavaMailSender> mailSenderProvider,
            @Value("${MAIL_USERNAME:noreply@careertrack.ai}") String fromAddress
    ) {
        this.reminderRepository = reminderRepository;
        this.mailSenderProvider = mailSenderProvider;
        this.fromAddress = fromAddress;
    }

    @Scheduled(fixedDelayString = "${app.reminders.poll-interval-ms:60000}")
    @Transactional
    public void sendDueReminders() {
        List<Reminder> dueReminders = reminderRepository
                .findByCompletedFalseAndSentFalseAndRemindAtLessThanEqual(Instant.now());

        if (dueReminders.isEmpty()) {
            return;
        }

        JavaMailSender mailSender = mailSenderProvider.getIfAvailable();
        for (Reminder reminder : dueReminders) {
            if (reminder.isSent()) {
                continue;
            }
            if (mailSender != null) {
                try {
                    SimpleMailMessage message = new SimpleMailMessage();
                    message.setFrom(fromAddress);
                    message.setTo(reminder.getUser().getEmail());
                    message.setSubject("CareerTrack AI Reminder: " + reminder.getTitle());
                    message.setText(reminder.getDescription() != null
                            ? reminder.getDescription()
                            : "Follow-up reminder: " + reminder.getTitle());
                    mailSender.send(message);
                } catch (Exception ex) {
                    log.warn("Failed to send reminder email for reminder {}: {}", reminder.getId(), ex.getMessage());
                    continue;
                }
            } else {
                log.debug("JavaMailSender not configured; marking reminder {} as sent", reminder.getId());
            }
            reminder.setSent(true);
            reminderRepository.save(reminder);
        }
    }
}
