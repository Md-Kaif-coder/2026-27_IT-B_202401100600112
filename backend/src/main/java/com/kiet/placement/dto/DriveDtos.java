package com.kiet.placement.dto;

import com.kiet.placement.model.ApplicationStatus;
import jakarta.validation.constraints.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public class DriveDtos {

    public record CreateDriveRequest(
        @NotBlank(message = "Job title is required")
        String title,

        @NotBlank(message = "Company name is required")
        String company,

        String description,

        @NotBlank(message = "Package is required (e.g. 12 LPA)")
        String packageLpa,

        String location,
        String jobType,

        @NotNull(message = "Minimum CGPA is required")
        @DecimalMin(value = "0.0", message = "Min CGPA must be between 0 and 10")
        @DecimalMax(value = "10.0", message = "Min CGPA must be between 0 and 10")
        Double minimumCgpa,

        @NotBlank(message = "Required skills are required")
        String requiredSkills,

        @NotNull(message = "Application deadline is required")
        LocalDate deadline
    ) {}

    public record StudentDriveResponse(
        Long id,
        String title,
        String company,
        String description,
        String packageLpa,
        Double packageNumeric,
        String location,
        String jobType,
        Double minimumCgpa,
        String requiredSkills,
        List<String> requiredSkillList,
        LocalDate deadline,
        boolean active,
        boolean deadlinePassed,
        String recruiterName,
        LocalDateTime createdAt,
        // Computed eligibility & skill match
        boolean eligible,
        String eligibilityReason,
        int skillMatchScore,
        List<String> matchedSkills,
        List<String> missingSkills,
        // Application state for current student
        boolean alreadyApplied,
        Long applicationId,
        ApplicationStatus applicationStatus,
        long totalApplicants
    ) {}

    public record RecruiterDriveResponse(
        Long id,
        String title,
        String company,
        String description,
        String packageLpa,
        Double packageNumeric,
        String location,
        String jobType,
        Double minimumCgpa,
        String requiredSkills,
        List<String> requiredSkillList,
        LocalDate deadline,
        boolean active,
        String recruiterName,
        String recruiterEmail,
        LocalDateTime createdAt,
        long totalApplicants,
        long shortlistedCount,
        long offeredCount
    ) {}
}
