package com.kiet.placement.dto;

import com.kiet.placement.model.Role;
import jakarta.validation.constraints.*;

public class AuthDtos {

    public record LoginRequest(
        @NotBlank(message = "Email is required")
        @Email(message = "Enter a valid email address")
        String email,

        @NotBlank(message = "Password is required")
        String password
    ) {}

    public record RegisterRequest(
        @NotBlank(message = "Full name is required")
        @Size(min = 2, max = 100, message = "Name must be between 2 and 100 characters")
        String name,

        @NotBlank(message = "Email is required")
        @Email(message = "Enter a valid email address")
        String email,

        @NotBlank(message = "Password is required")
        @Size(min = 6, max = 100, message = "Password must be at least 6 characters")
        String password,

        @NotNull(message = "Role is required")
        Role role,

        // Student fields (optional for recruiter/admin)
        String rollNumber,
        String branch,
        @DecimalMin(value = "0.0", message = "CGPA cannot be negative")
        @DecimalMax(value = "10.0", message = "CGPA cannot exceed 10.0")
        Double cgpa,
        String skills,
        @Min(value = 2020, message = "Enter a valid graduation year")
        @Max(value = 2035, message = "Enter a valid graduation year")
        Integer graduationYear,
        String phone,

        // Recruiter fields
        String companyName,
        String designation
    ) {}

    public record AuthUserResponse(
        Long id,
        String name,
        String email,
        Role role,
        String subtitle
    ) {}

    public record AuthResponse(
        String token,
        AuthUserResponse user
    ) {}
}
