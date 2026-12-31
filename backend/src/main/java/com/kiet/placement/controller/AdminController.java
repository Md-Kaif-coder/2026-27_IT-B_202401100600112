package com.kiet.placement.controller;

import com.kiet.placement.dto.AdminDtos.*;
import com.kiet.placement.dto.ApplicationDtos.ApplicationResponse;
import com.kiet.placement.dto.DriveDtos.RecruiterDriveResponse;
import com.kiet.placement.service.AdminService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/overview")
    public ResponseEntity<AdminOverviewResponse> getOverview() {
        return ResponseEntity.ok(adminService.getOverview());
    }

    @GetMapping("/students")
    public ResponseEntity<List<AdminStudentRow>> getStudents() {
        return ResponseEntity.ok(adminService.getAllStudents());
    }

    @GetMapping("/recruiters")
    public ResponseEntity<List<AdminRecruiterRow>> getRecruiters() {
        return ResponseEntity.ok(adminService.getAllRecruiters());
    }

    @GetMapping("/drives")
    public ResponseEntity<List<RecruiterDriveResponse>> getDrives() {
        return ResponseEntity.ok(adminService.getAllDrives());
    }

    @GetMapping("/applications")
    public ResponseEntity<List<ApplicationResponse>> getApplications() {
        return ResponseEntity.ok(adminService.getAllApplications());
    }

    @PatchMapping("/drives/{driveId}/toggle")
    public ResponseEntity<RecruiterDriveResponse> toggleDrive(@PathVariable Long driveId) {
        return ResponseEntity.ok(adminService.toggleDrive(driveId));
    }

    @DeleteMapping("/drives/{driveId}")
    public ResponseEntity<Void> deleteDrive(@PathVariable Long driveId) {
        adminService.deleteDrive(driveId);
        return ResponseEntity.noContent().build();
    }
}
