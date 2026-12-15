package com.careertrack.controller;

import com.careertrack.dto.ApiResponse;
import com.careertrack.dto.PagedResponse;
import com.careertrack.dto.analytics.ApplicationAnalyticsResponse;
import com.careertrack.dto.application.ApplicationResponse;
import com.careertrack.dto.application.CreateApplicationRequest;
import com.careertrack.dto.application.StatusHistoryResponse;
import com.careertrack.dto.application.UpdateApplicationRequest;
import com.careertrack.entity.ApplicationStatus;
import com.careertrack.security.UserPrincipal;
import com.careertrack.service.AnalyticsService;
import com.careertrack.service.ApplicationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/applications")
@PreAuthorize("hasRole('CANDIDATE')")
@Tag(name = "Job Applications", description = "Candidate job application CRUD, filtering, and status history")
public class ApplicationController {

    private final ApplicationService applicationService;
    private final AnalyticsService analyticsService;

    public ApplicationController(ApplicationService applicationService, AnalyticsService analyticsService) {
        this.applicationService = applicationService;
        this.analyticsService = analyticsService;
    }

    @PostMapping
    @Operation(summary = "Create a new job application")
    public ResponseEntity<ApiResponse<ApplicationResponse>> create(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreateApplicationRequest request
    ) {
        ApplicationResponse response = applicationService.create(principal.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Application created successfully", response));
    }

    @GetMapping
    @Operation(summary = "List job applications for the authenticated candidate")
    public ResponseEntity<ApiResponse<PagedResponse<ApplicationResponse>>> list(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) String company,
            @RequestParam(required = false) ApplicationStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "desc") String sortDir
    ) {
        PagedResponse<ApplicationResponse> response = applicationService.list(
                principal.getId(),
                company,
                status,
                page,
                size,
                sortDir
        );
        return ResponseEntity.ok(ApiResponse.ok("Applications retrieved successfully", response));
    }

    @GetMapping("/analytics")
    @Operation(summary = "Get job search analytics for the authenticated candidate")
    public ResponseEntity<ApiResponse<ApplicationAnalyticsResponse>> getAnalytics(
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
                "Analytics retrieved successfully",
                analyticsService.getCandidateAnalytics(principal.getId())
        ));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get a job application by ID")
    public ResponseEntity<ApiResponse<ApplicationResponse>> getById(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id
    ) {
        ApplicationResponse response = applicationService.getById(principal.getId(), id);
        return ResponseEntity.ok(ApiResponse.ok("Application retrieved successfully", response));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update a job application")
    public ResponseEntity<ApiResponse<ApplicationResponse>> update(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody UpdateApplicationRequest request
    ) {
        ApplicationResponse response = applicationService.update(principal.getId(), id, request);
        return ResponseEntity.ok(ApiResponse.ok("Application updated successfully", response));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a job application")
    public ResponseEntity<ApiResponse<Void>> delete(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id
    ) {
        applicationService.delete(principal.getId(), id);
        return ResponseEntity.ok(ApiResponse.ok("Application deleted successfully", null));
    }

    @GetMapping("/{id}/history")
    @Operation(summary = "Get status change history for a job application")
    public ResponseEntity<ApiResponse<List<StatusHistoryResponse>>> getStatusHistory(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id
    ) {
        List<StatusHistoryResponse> history = applicationService.getStatusHistory(principal.getId(), id);
        return ResponseEntity.ok(ApiResponse.ok("Status history retrieved successfully", history));
    }
}
