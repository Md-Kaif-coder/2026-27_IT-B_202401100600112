package com.kiet.placement.dto;

import com.kiet.placement.model.ApplicationStatus;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public class ApplicationDtos {

    public record ApplyRequest(
        @NotNull(message = "Drive ID is required")
        Long driveId
    ) {}

    public record UpdateStatusRequest(
        @NotNull(message = "Status is required")
        ApplicationStatus status,
        LocalDateTime interviewDate,
        String interviewMode,
        String recruiterNotes
    ) {}

    public record ApplicationResponse(
        Long id,
        Long driveId,
        String driveTitle,
        String company,
        String packageLpa,
        String location,
        String jobType,
        Double minimumCgpa,
        LocalDate deadline,
        Long studentId,
        String studentName,
        String studentEmail,
        String studentRollNumber,
        String studentBranch,
        Double studentCgpa,
        String studentSkills,
        List<String> studentSkillList,
        Integer graduationYear,
        String studentPhone,
        ApplicationStatus status,
        int skillMatchScore,
        List<String> matchedSkills,
        List<String> missingSkills,
        boolean eligible,
        LocalDateTime interviewDate,
        String interviewMode,
        String recruiterNotes,
        LocalDateTime appliedAt,
        LocalDateTime updatedAt
    ) {}
}
