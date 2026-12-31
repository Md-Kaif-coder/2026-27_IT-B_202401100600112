package com.kiet.placement.controller;

import com.kiet.placement.dto.ApplicationDtos.ApplicationResponse;
import com.kiet.placement.dto.ApplicationDtos.ApplyRequest;
import com.kiet.placement.dto.DriveDtos.StudentDriveResponse;
import com.kiet.placement.dto.StudentDtos.StudentProfileResponse;
import com.kiet.placement.dto.StudentDtos.UpdateStudentProfileRequest;
import com.kiet.placement.service.StudentService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/student")
@PreAuthorize("hasRole('STUDENT')")
public class StudentController {

    private final StudentService studentService;

    public StudentController(StudentService studentService) {
        this.studentService = studentService;
    }

    @GetMapping("/profile")
    public ResponseEntity<StudentProfileResponse> getProfile(Authentication auth) {
        return ResponseEntity.ok(studentService.getProfile(auth.getName()));
    }

    @PutMapping("/profile")
    public ResponseEntity<StudentProfileResponse> updateProfile(
            Authentication auth,
            @Valid @RequestBody UpdateStudentProfileRequest req) {
        return ResponseEntity.ok(studentService.updateProfile(auth.getName(), req));
    }

    @GetMapping("/drives")
    public ResponseEntity<List<StudentDriveResponse>> getDrives(Authentication auth) {
        return ResponseEntity.ok(studentService.getAvailableDrives(auth.getName()));
    }

    @PostMapping("/applications")
    public ResponseEntity<ApplicationResponse> apply(
            Authentication auth,
            @Valid @RequestBody ApplyRequest req) {
        return ResponseEntity.ok(studentService.applyToDrive(auth.getName(), req.driveId()));
    }

    @GetMapping("/applications")
    public ResponseEntity<List<ApplicationResponse>> getMyApplications(Authentication auth) {
        return ResponseEntity.ok(studentService.getMyApplications(auth.getName()));
    }
}
