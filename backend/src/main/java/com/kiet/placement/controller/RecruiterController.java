package com.kiet.placement.controller;

import com.kiet.placement.dto.ApplicationDtos.ApplicationResponse;
import com.kiet.placement.dto.ApplicationDtos.UpdateStatusRequest;
import com.kiet.placement.dto.DriveDtos.CreateDriveRequest;
import com.kiet.placement.dto.DriveDtos.RecruiterDriveResponse;
import com.kiet.placement.model.ApplicationStatus;
import com.kiet.placement.service.RecruiterService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/recruiter")
@PreAuthorize("hasRole('RECRUITER')")
public class RecruiterController {

    private final RecruiterService recruiterService;

    public RecruiterController(RecruiterService recruiterService) {
        this.recruiterService = recruiterService;
    }

    @GetMapping("/profile")
    public ResponseEntity<Map<String, String>> getProfile(Authentication auth) {
        return ResponseEntity.ok(Map.of(
                "email", auth.getName(),
                "companyName", recruiterService.getRecruiterCompany(auth.getName())
        ));
    }

    @GetMapping("/drives")
    public ResponseEntity<List<RecruiterDriveResponse>> getMyDrives(Authentication auth) {
        return ResponseEntity.ok(recruiterService.getMyDrives(auth.getName()));
    }

    @PostMapping("/drives")
    public ResponseEntity<RecruiterDriveResponse> createDrive(
            Authentication auth,
            @Valid @RequestBody CreateDriveRequest req) {
        return ResponseEntity.ok(recruiterService.createDrive(auth.getName(), req));
    }

    @PatchMapping("/drives/{driveId}/toggle")
    public ResponseEntity<RecruiterDriveResponse> toggleDrive(
            Authentication auth,
            @PathVariable Long driveId) {
        return ResponseEntity.ok(recruiterService.toggleDriveStatus(auth.getName(), driveId));
    }

    @DeleteMapping("/drives/{driveId}")
    public ResponseEntity<Void> deleteDrive(Authentication auth, @PathVariable Long driveId) {
        recruiterService.deleteDrive(auth.getName(), driveId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/applicants")
    public ResponseEntity<List<ApplicationResponse>> getApplicants(
            Authentication auth,
            @RequestParam(required = false) Long driveId,
            @RequestParam(required = false) ApplicationStatus status) {
        return ResponseEntity.ok(recruiterService.getApplicants(auth.getName(), driveId, status));
    }

    @PatchMapping("/applications/{applicationId}/status")
    public ResponseEntity<ApplicationResponse> updateStatus(
            Authentication auth,
            @PathVariable Long applicationId,
            @Valid @RequestBody UpdateStatusRequest req) {
        return ResponseEntity.ok(recruiterService.updateApplicationStatus(auth.getName(), applicationId, req));
    }
}
