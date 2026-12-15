package com.careertrack.controller;

import com.careertrack.dto.ApiResponse;
import com.careertrack.dto.PagedResponse;
import com.careertrack.dto.job.CandidateMatchResponse;
import com.careertrack.dto.job.CreateJobRequest;
import com.careertrack.dto.job.JobResponse;
import com.careertrack.dto.job.UpdateJobRequest;
import com.careertrack.security.UserPrincipal;
import com.careertrack.service.RecruiterJobService;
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

@RestController
@RequestMapping("/api/jobs")
@PreAuthorize("hasRole('RECRUITER')")
@Tag(name = "Recruiter Jobs", description = "Recruiter job management and anonymized candidate shortlisting")
public class RecruiterController {

    private final RecruiterJobService recruiterJobService;

    public RecruiterController(RecruiterJobService recruiterJobService) {
        this.recruiterJobService = recruiterJobService;
    }

    @PostMapping
    @Operation(summary = "Post a new job opening")
    public ResponseEntity<ApiResponse<JobResponse>> create(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreateJobRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Job created successfully", recruiterJobService.create(principal.getId(), request)));
    }

    @GetMapping
    @Operation(summary = "List jobs posted by the authenticated recruiter")
    public ResponseEntity<ApiResponse<PagedResponse<JobResponse>>> list(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Jobs retrieved successfully", recruiterJobService.list(principal.getId(), page, size)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get a job opening by ID")
    public ResponseEntity<ApiResponse<JobResponse>> getById(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Job retrieved successfully", recruiterJobService.getById(principal.getId(), id)));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update a job opening")
    public ResponseEntity<ApiResponse<JobResponse>> update(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody UpdateJobRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Job updated successfully", recruiterJobService.update(principal.getId(), id, request)));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a job opening")
    public ResponseEntity<ApiResponse<Void>> delete(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id
    ) {
        recruiterJobService.delete(principal.getId(), id);
        return ResponseEntity.ok(ApiResponse.ok("Job deleted successfully", null));
    }

    @GetMapping("/{id}/candidates")
    @Operation(summary = "List ranked anonymized candidates for a job")
    public ResponseEntity<ApiResponse<PagedResponse<CandidateMatchResponse>>> getCandidates(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
                "Candidates retrieved successfully",
                recruiterJobService.getCandidates(principal.getId(), id, page, size)
        ));
    }

    @PostMapping("/{id}/shortlist/{candidateId}")
    @Operation(summary = "Shortlist a candidate for a job")
    public ResponseEntity<ApiResponse<CandidateMatchResponse>> shortlistCandidate(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @PathVariable Long candidateId
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
                "Candidate shortlisted successfully",
                recruiterJobService.shortlistCandidate(principal.getId(), id, candidateId)
        ));
    }
}
