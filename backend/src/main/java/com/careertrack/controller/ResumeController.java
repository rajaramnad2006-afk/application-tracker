package com.careertrack.controller;

import com.careertrack.dto.ApiResponse;
import com.careertrack.dto.ai.ResumeMatchRequest;
import com.careertrack.dto.ai.ResumeMatchResponse;
import com.careertrack.dto.resume.ResumeResponse;
import com.careertrack.security.UserPrincipal;
import com.careertrack.service.AiAnalysisService;
import com.careertrack.service.ResumeService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/resumes")
@PreAuthorize("hasRole('CANDIDATE')")
@Tag(name = "Resumes", description = "Candidate resume PDF upload, retrieval, and deletion")
public class ResumeController {

    private final ResumeService resumeService;
    private final AiAnalysisService aiAnalysisService;

    public ResumeController(ResumeService resumeService, AiAnalysisService aiAnalysisService) {
        this.resumeService = resumeService;
        this.aiAnalysisService = aiAnalysisService;
    }

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Upload a PDF resume")
    public ResponseEntity<ApiResponse<ResumeResponse>> upload(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam("file") MultipartFile file
    ) {
        ResumeResponse response = resumeService.upload(principal.getId(), file);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Resume uploaded successfully", response));
    }

    @GetMapping("/me")
    @Operation(summary = "List resumes uploaded by the authenticated candidate")
    public ResponseEntity<ApiResponse<List<ResumeResponse>>> listMyResumes(
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
                "Resumes retrieved successfully",
                resumeService.listMyResumes(principal.getId())
        ));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get a resume by ID")
    public ResponseEntity<ApiResponse<ResumeResponse>> getById(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
                "Resume retrieved successfully",
                resumeService.getById(principal.getId(), id)
        ));
    }

    @PostMapping("/match")
    @Operation(summary = "Analyze resume-job compatibility using AI")
    public ResponseEntity<ApiResponse<ResumeMatchResponse>> match(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody ResumeMatchRequest request
    ) {
        ResumeMatchResponse response = aiAnalysisService.matchResume(principal.getId(), request);
        return ResponseEntity.ok(ApiResponse.ok("Resume analysis completed", response));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a resume")
    public ResponseEntity<ApiResponse<Void>> delete(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id
    ) {
        resumeService.delete(principal.getId(), id);
        return ResponseEntity.ok(ApiResponse.ok("Resume deleted successfully", null));
    }
}
