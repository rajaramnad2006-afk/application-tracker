package com.careertrack.service;

import com.careertrack.dto.PagedResponse;
import com.careertrack.dto.application.ApplicationResponse;
import com.careertrack.dto.application.CreateApplicationRequest;
import com.careertrack.dto.application.StatusHistoryResponse;
import com.careertrack.dto.application.UpdateApplicationRequest;
import com.careertrack.entity.ApplicationStatus;
import com.careertrack.entity.ApplicationStatusHistory;
import com.careertrack.entity.JobApplication;
import com.careertrack.entity.User;
import com.careertrack.exception.ResourceNotFoundException;
import com.careertrack.mapper.ApplicationMapper;
import com.careertrack.repository.ApplicationStatusHistoryRepository;
import com.careertrack.repository.JobApplicationRepository;
import com.careertrack.repository.UserRepository;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@Service
public class ApplicationService {

    private final JobApplicationRepository applicationRepository;
    private final ApplicationStatusHistoryRepository historyRepository;
    private final UserRepository userRepository;
    private final ApplicationMapper applicationMapper;

    public ApplicationService(
            JobApplicationRepository applicationRepository,
            ApplicationStatusHistoryRepository historyRepository,
            UserRepository userRepository,
            ApplicationMapper applicationMapper
    ) {
        this.applicationRepository = applicationRepository;
        this.historyRepository = historyRepository;
        this.userRepository = userRepository;
        this.applicationMapper = applicationMapper;
    }

    @Transactional
    public ApplicationResponse create(Long userId, CreateApplicationRequest request) {
        User owner = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        ApplicationStatus initialStatus = request.status() != null ? request.status() : ApplicationStatus.APPLIED;

        JobApplication application = new JobApplication();
        application.setUser(owner);
        application.setCompany(request.company().trim());
        application.setPosition(request.position().trim());
        application.setCompanyWebsite(trimToNull(request.companyWebsite()));
        application.setJobLocation(trimToNull(request.jobLocation()));
        application.setEmploymentType(request.employmentType());
        application.setSalaryRange(trimToNull(request.salaryRange()));
        application.setStatus(initialStatus);
        application.setAppliedDate(request.appliedDate());
        application.setNotes(trimToNull(request.notes()));
        application.setJobDescription(trimToNull(request.jobDescription()));
        application.setMatchScore(request.matchScore());

        JobApplication saved = applicationRepository.save(application);
        recordStatusChange(saved, null, initialStatus, owner);
        return applicationMapper.toResponse(saved);
    }

    @Transactional(readOnly = true)
    public PagedResponse<ApplicationResponse> list(
            Long userId,
            String company,
            ApplicationStatus status,
            int page,
            int size,
            String sortDir
    ) {
        int safePage = Math.max(0, page);
        int safeSize = Math.min(Math.max(1, size), 100);
        Sort.Direction direction = "asc".equalsIgnoreCase(sortDir) ? Sort.Direction.ASC : Sort.Direction.DESC;
        Pageable pageable = PageRequest.of(safePage, safeSize, Sort.by(direction, "appliedDate", "id"));

        Specification<JobApplication> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.equal(root.get("user").get("id"), userId));
            if (company != null && !company.isBlank()) {
                predicates.add(cb.like(
                        cb.lower(root.get("company")),
                        "%" + company.trim().toLowerCase(Locale.ROOT) + "%"
                ));
            }
            if (status != null) {
                predicates.add(cb.equal(root.get("status"), status));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Page<ApplicationResponse> mapped = applicationRepository.findAll(spec, pageable)
                .map(applicationMapper::toResponse);
        return PagedResponse.from(mapped);
    }

    @Transactional(readOnly = true)
    public ApplicationResponse getById(Long userId, Long applicationId) {
        JobApplication application = findOwnedApplication(userId, applicationId);
        return applicationMapper.toResponse(application);
    }

    @Transactional
    public ApplicationResponse update(Long userId, Long applicationId, UpdateApplicationRequest request) {
        JobApplication application = findOwnedApplication(userId, applicationId);
        ApplicationStatus oldStatus = application.getStatus();
        ApplicationStatus newStatus = request.status();

        application.setCompany(request.company().trim());
        application.setPosition(request.position().trim());
        application.setCompanyWebsite(trimToNull(request.companyWebsite()));
        application.setJobLocation(trimToNull(request.jobLocation()));
        application.setEmploymentType(request.employmentType());
        application.setSalaryRange(trimToNull(request.salaryRange()));
        application.setStatus(newStatus);
        application.setAppliedDate(request.appliedDate());
        application.setNotes(trimToNull(request.notes()));
        application.setJobDescription(trimToNull(request.jobDescription()));
        application.setMatchScore(request.matchScore());

        JobApplication saved = applicationRepository.save(application);
        if (oldStatus != newStatus) {
            recordStatusChange(saved, oldStatus, newStatus, application.getUser());
        }
        return applicationMapper.toResponse(saved);
    }

    @Transactional
    public void delete(Long userId, Long applicationId) {
        JobApplication application = findOwnedApplication(userId, applicationId);
        applicationRepository.delete(application);
    }

    @Transactional(readOnly = true)
    public List<StatusHistoryResponse> getStatusHistory(Long userId, Long applicationId) {
        findOwnedApplication(userId, applicationId);
        return historyRepository.findByApplicationIdOrderByChangedAtDesc(applicationId)
                .stream()
                .map(applicationMapper::toHistoryResponse)
                .toList();
    }

    public JobApplication findOwnedApplication(Long userId, Long applicationId) {
        JobApplication application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Job application not found"));
        if (!application.getUser().getId().equals(userId)) {
            throw new AccessDeniedException("You do not have permission to access this job application");
        }
        return application;
    }

    private void recordStatusChange(
            JobApplication application,
            ApplicationStatus oldStatus,
            ApplicationStatus newStatus,
            User changedBy
    ) {
        ApplicationStatusHistory history = new ApplicationStatusHistory();
        history.setApplication(application);
        history.setOldStatus(oldStatus);
        history.setNewStatus(newStatus);
        history.setChangedBy(changedBy);
        historyRepository.save(history);
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
