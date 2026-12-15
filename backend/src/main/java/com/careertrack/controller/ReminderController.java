package com.careertrack.controller;

import com.careertrack.dto.ApiResponse;
import com.careertrack.dto.reminder.CreateReminderRequest;
import com.careertrack.dto.reminder.ReminderResponse;
import com.careertrack.dto.reminder.UpdateReminderRequest;
import com.careertrack.security.UserPrincipal;
import com.careertrack.service.ReminderService;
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
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/reminders")
@PreAuthorize("hasRole('CANDIDATE')")
@Tag(name = "Reminders", description = "Candidate follow-up reminder CRUD and upcoming schedule")
public class ReminderController {

    private final ReminderService reminderService;

    public ReminderController(ReminderService reminderService) {
        this.reminderService = reminderService;
    }

    @PostMapping
    @Operation(summary = "Create a follow-up reminder")
    public ResponseEntity<ApiResponse<ReminderResponse>> create(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreateReminderRequest request
    ) {
        ReminderResponse response = reminderService.create(principal.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Reminder created successfully", response));
    }

    @GetMapping
    @Operation(summary = "List all reminders for the authenticated candidate")
    public ResponseEntity<ApiResponse<List<ReminderResponse>>> listAll(
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
                "Reminders retrieved successfully",
                reminderService.listAll(principal.getId())
        ));
    }

    @GetMapping("/upcoming")
    @Operation(summary = "List upcoming uncompleted reminders")
    public ResponseEntity<ApiResponse<List<ReminderResponse>>> listUpcoming(
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
                "Upcoming reminders retrieved successfully",
                reminderService.listUpcoming(principal.getId())
        ));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update a reminder")
    public ResponseEntity<ApiResponse<ReminderResponse>> update(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody UpdateReminderRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
                "Reminder updated successfully",
                reminderService.update(principal.getId(), id, request)
        ));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a reminder")
    public ResponseEntity<ApiResponse<Void>> delete(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id
    ) {
        reminderService.delete(principal.getId(), id);
        return ResponseEntity.ok(ApiResponse.ok("Reminder deleted successfully", null));
    }
}
