package com.careertrack.service;

import com.careertrack.dto.application.ApplicationResponse;
import com.careertrack.dto.application.CreateApplicationRequest;
import com.careertrack.dto.application.UpdateApplicationRequest;
import com.careertrack.entity.ApplicationStatus;
import com.careertrack.entity.ApplicationStatusHistory;
import com.careertrack.entity.EmploymentType;
import com.careertrack.entity.JobApplication;
import com.careertrack.entity.Role;
import com.careertrack.entity.User;
import com.careertrack.exception.ResourceNotFoundException;
import com.careertrack.mapper.ApplicationMapper;
import com.careertrack.repository.ApplicationStatusHistoryRepository;
import com.careertrack.repository.JobApplicationRepository;
import com.careertrack.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.access.AccessDeniedException;

import java.time.LocalDate;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ApplicationServiceTest {

    @Mock
    private JobApplicationRepository applicationRepository;

    @Mock
    private ApplicationStatusHistoryRepository historyRepository;

    @Mock
    private UserRepository userRepository;

    private ApplicationService applicationService;
    private User owner;

    @BeforeEach
    void setUp() {
        applicationService = new ApplicationService(
                applicationRepository,
                historyRepository,
                userRepository,
                new ApplicationMapper()
        );
        owner = new User();
        owner.setId(1L);
        owner.setFullName("Raja");
        owner.setEmail("raja@example.com");
        owner.setRole(Role.CANDIDATE);
    }

    @Test
    void create_savesApplicationAndRecordsInitialStatusHistory() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(owner));
        when(applicationRepository.save(any(JobApplication.class))).thenAnswer(invocation -> {
            JobApplication saved = invocation.getArgument(0);
            saved.setId(10L);
            return saved;
        });

        CreateApplicationRequest request = new CreateApplicationRequest(
                "Northstar Labs",
                "Senior Java Engineer",
                "https://northstar.example",
                "Remote",
                EmploymentType.FULL_TIME,
                "$150k-$180k",
                null,
                LocalDate.of(2026, 12, 1),
                "Great team",
                "Spring Boot and MySQL",
                85
        );

        ApplicationResponse response = applicationService.create(1L, request);

        assertThat(response.id()).isEqualTo(10L);
        assertThat(response.company()).isEqualTo("Northstar Labs");
        assertThat(response.status()).isEqualTo(ApplicationStatus.APPLIED);

        ArgumentCaptor<ApplicationStatusHistory> historyCaptor = ArgumentCaptor.forClass(ApplicationStatusHistory.class);
        verify(historyRepository).save(historyCaptor.capture());
        assertThat(historyCaptor.getValue().getOldStatus()).isNull();
        assertThat(historyCaptor.getValue().getNewStatus()).isEqualTo(ApplicationStatus.APPLIED);
    }

    @Test
    void update_recordsStatusHistoryOnlyWhenStatusChanges() {
        JobApplication existing = new JobApplication();
        existing.setId(10L);
        existing.setUser(owner);
        existing.setCompany("Northstar Labs");
        existing.setPosition("Senior Java Engineer");
        existing.setEmploymentType(EmploymentType.FULL_TIME);
        existing.setStatus(ApplicationStatus.APPLIED);
        existing.setAppliedDate(LocalDate.of(2026, 12, 1));

        when(applicationRepository.findById(10L)).thenReturn(Optional.of(existing));
        when(applicationRepository.save(any(JobApplication.class))).thenAnswer(invocation -> invocation.getArgument(0));

        UpdateApplicationRequest request = new UpdateApplicationRequest(
                "Northstar Labs",
                "Staff Java Engineer",
                null,
                "Remote",
                EmploymentType.FULL_TIME,
                "$170k",
                ApplicationStatus.INTERVIEW,
                LocalDate.of(2026, 12, 1),
                "Moved to interview",
                null,
                90
        );

        ApplicationResponse updated = applicationService.update(1L, 10L, request);

        assertThat(updated.status()).isEqualTo(ApplicationStatus.INTERVIEW);
        assertThat(updated.position()).isEqualTo("Staff Java Engineer");

        ArgumentCaptor<ApplicationStatusHistory> historyCaptor = ArgumentCaptor.forClass(ApplicationStatusHistory.class);
        verify(historyRepository).save(historyCaptor.capture());
        assertThat(historyCaptor.getValue().getOldStatus()).isEqualTo(ApplicationStatus.APPLIED);
        assertThat(historyCaptor.getValue().getNewStatus()).isEqualTo(ApplicationStatus.INTERVIEW);
    }

    @Test
    void getById_throwsAccessDeniedWhenNotOwner() {
        User otherUser = new User();
        otherUser.setId(2L);

        JobApplication existing = new JobApplication();
        existing.setId(10L);
        existing.setUser(otherUser);

        when(applicationRepository.findById(10L)).thenReturn(Optional.of(existing));

        assertThatThrownBy(() -> applicationService.getById(1L, 10L))
                .isInstanceOf(AccessDeniedException.class);
    }

    @Test
    void delete_throwsNotFoundWhenMissing() {
        when(applicationRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> applicationService.delete(1L, 99L))
                .isInstanceOf(ResourceNotFoundException.class);
        verify(applicationRepository, never()).delete(any(JobApplication.class));
    }
}
