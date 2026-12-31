package com.kiet.placement.service;

import com.kiet.placement.dto.AuthDtos.*;
import com.kiet.placement.exception.BadRequestException;
import com.kiet.placement.model.*;
import com.kiet.placement.repository.RecruiterProfileRepository;
import com.kiet.placement.repository.StudentProfileRepository;
import com.kiet.placement.repository.UserRepository;
import com.kiet.placement.security.JwtService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final StudentProfileRepository studentRepo;
    private final RecruiterProfileRepository recruiterRepo;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    public AuthService(UserRepository userRepository,
                       StudentProfileRepository studentRepo,
                       RecruiterProfileRepository recruiterRepo,
                       PasswordEncoder passwordEncoder,
                       JwtService jwtService,
                       AuthenticationManager authenticationManager) {
        this.userRepository = userRepository;
        this.studentRepo = studentRepo;
        this.recruiterRepo = recruiterRepo;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
    }

    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.email().trim().toLowerCase(), request.password())
        );

        User user = userRepository.findByEmailIgnoreCase(request.email().trim())
                .orElseThrow(() -> new BadRequestException("User not found."));

        String token = jwtService.generateToken(user);
        return new AuthResponse(token, buildUserResponse(user));
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String email = request.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new BadRequestException("An account with this email already exists.");
        }
        if (request.role() == Role.ADMIN) {
            throw new BadRequestException("Admin accounts cannot be self-registered. Please contact T&P Cell.");
        }

        User user = new User(
                request.name().trim(),
                email,
                passwordEncoder.encode(request.password()),
                request.role()
        );
        user = userRepository.save(user);

        if (request.role() == Role.STUDENT) {
            String branch = (request.branch() != null && !request.branch().isBlank()) ? request.branch().trim() : "CSE";
            double cgpa = request.cgpa() != null ? request.cgpa() : 7.0;
            int gradYear = request.graduationYear() != null ? request.graduationYear() : 2026;
            String skills = (request.skills() != null && !request.skills().isBlank()) ? request.skills().trim() : "Java, SQL";
            String roll = (request.rollNumber() != null && !request.rollNumber().isBlank())
                    ? request.rollNumber().trim()
                    : "KIET" + gradYear + String.format("%03d", user.getId());

            StudentProfile profile = new StudentProfile(user, roll, branch, cgpa, skills, gradYear,
                    request.phone() != null ? request.phone().trim() : "");
            studentRepo.save(profile);
        } else if (request.role() == Role.RECRUITER) {
            if (request.companyName() == null || request.companyName().isBlank()) {
                throw new BadRequestException("Company name is required for recruiter registration.");
            }
            RecruiterProfile profile = new RecruiterProfile(
                    user,
                    request.companyName().trim(),
                    request.designation() != null && !request.designation().isBlank()
                            ? request.designation().trim() : "Campus Recruiter",
                    request.phone() != null ? request.phone().trim() : ""
            );
            recruiterRepo.save(profile);
        }

        String token = jwtService.generateToken(user);
        return new AuthResponse(token, buildUserResponse(user));
    }

    public AuthUserResponse getCurrentUser(String email) {
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new BadRequestException("User not found."));
        return buildUserResponse(user);
    }

    private AuthUserResponse buildUserResponse(User user) {
        String subtitle = switch (user.getRole()) {
            case STUDENT -> studentRepo.findByUserId(user.getId())
                    .map(s -> s.getBranch() + " • CGPA " + String.format("%.2f", s.getCgpa()))
                    .orElse("Student");
            case RECRUITER -> recruiterRepo.findByUserId(user.getId())
                    .map(r -> r.getCompanyName() + " • " + r.getDesignation())
                    .orElse("Recruiter");
            case ADMIN -> "Training & Placement Cell";
        };
        return new AuthUserResponse(user.getId(), user.getName(), user.getEmail(), user.getRole(), subtitle);
    }
}
