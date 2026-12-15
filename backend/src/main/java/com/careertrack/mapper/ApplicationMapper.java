package com.careertrack.mapper;

import com.careertrack.dto.application.ApplicationResponse;
import com.careertrack.dto.application.StatusHistoryResponse;
import com.careertrack.entity.ApplicationStatusHistory;
import com.careertrack.entity.JobApplication;
import org.springframework.stereotype.Component;

@Component
public class ApplicationMapper {

    public ApplicationResponse toResponse(JobApplication entity) {
        return new ApplicationResponse(
                entity.getId(),
                entity.getCompany(),
                entity.getPosition(),
                entity.getCompanyWebsite(),
                entity.getJobLocation(),
                entity.getEmploymentType(),
                entity.getSalaryRange(),
                entity.getStatus(),
                entity.getAppliedDate(),
                entity.getNotes(),
                entity.getJobDescription(),
                entity.getMatchScore(),
                entity.getCreatedAt(),
                entity.getUpdatedAt()
        );
    }

    public StatusHistoryResponse toHistoryResponse(ApplicationStatusHistory history) {
        return new StatusHistoryResponse(
                history.getId(),
                history.getApplication().getId(),
                history.getOldStatus(),
                history.getNewStatus(),
                history.getChangedBy().getId(),
                history.getChangedBy().getFullName(),
                history.getChangedAt()
        );
    }
}
