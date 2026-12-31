package com.kiet.placement.dto;

import jakarta.validation.constraints.*;
import java.util.List;

public class StudentDtos {

    public record StudentProfileResponse(
        Long id,
        Long userId,
        String name,
        String email,
        String rollNumber,
        String branch,
        Double cgpa,
        String skills,
        List<String> skillList,
        Integer graduationYear,
        String phone,
        String resumeLink,
        long totalApplications,
        long offersCount
    ) {}

    public record UpdateStudentProfileRequest(
        @NotBlank(message = "Name is required")
        @Size(min = 2, max = 100)
        String name,

        String rollNumber,

        @NotBlank(message = "Branch is required")
        String branch,

        @NotNull(message = "CGPA is required")
        @DecimalMin(value = "0.0", message = "CGPA must be between 0.0 and 10.0")
        @DecimalMax(value = "10.0", message = "CGPA must be between 0.0 and 10.0")
        Double cgpa,

        @NotBlank(message = "Add at least one skill")
        String skills,

        @NotNull(message = "Graduation year is required")
        @Min(value = 2020, message = "Invalid graduation year")
        @Max(value = 2035, message = "Invalid graduation year")
        Integer graduationYear,

        String phone,
        String resumeLink
    ) {}
}
