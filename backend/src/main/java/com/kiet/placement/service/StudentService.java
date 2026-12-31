package com.kiet.placement.service;

import com.kiet.placement.dto.ApplicationDtos.ApplicationResponse;
import com.kiet.placement.dto.DriveDtos.StudentDriveResponse;
import com.kiet.placement.dto.StudentDtos.*;
import com.kiet.placement.exception.BadRequestException;
import com.kiet.placement.exception.ResourceNotFoundException;
import com.kiet.placement.model.*;
import com.kiet.placement.repository.ApplicationRepository;
import com.kiet.placement.repository.PlacementDriveRepository;
import com.kiet.placement.repository.StudentProfileRepository;
import com.kiet.placement.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class StudentService {

    private final StudentProfileRepository studentRepo;
    private final UserRepository userRepo;
    private final PlacementDriveRepository driveRepo;
    private final ApplicationRepository appRepo;
    private final SkillMatchService skillMatchService;

    public StudentService(StudentProfileRepository studentRepo,
                          UserRepository userRepo,
                          PlacementDriveRepository driveRepo,
                          ApplicationRepository appRepo,
                          SkillMatchService skillMatchService) {
        this.studentRepo = studentRepo;
        this.userRepo = userRepo;
        this.driveRepo = driveRepo;
        this.appRepo = appRepo;
        this.skillMatchService = skillMatchService;
    }

    public StudentProfileResponse getProfile(String email) {
        StudentProfile student = getStudentByEmail(email);
        return toProfileResponse(student);
    }

    @Transactional
    public StudentProfileResponse updateProfile(String email, UpdateStudentProfileRequest req) {
        StudentProfile student = getStudentByEmail(email);
        User user = student.getUser();
        user.setName(req.name().trim());
        userRepo.save(user);

        if (req.rollNumber() != null && !req.rollNumber().isBlank()) {
            student.setRollNumber(req.rollNumber().trim());
        }
        student.setBranch(req.branch().trim());
        student.setCgpa(Math.round(req.cgpa() * 100.0) / 100.0);
        student.setSkills(req.skills().trim());
        student.setGraduationYear(req.graduationYear());
        student.setPhone(req.phone() != null ? req.phone().trim() : "");
        student.setResumeLink(req.resumeLink() != null ? req.resumeLink().trim() : "");
        studentRepo.save(student);

        // Keep stored match scores in sync for student's existing applications
        List<Application> existingApps = appRepo.findByStudentIdOrderByAppliedAtDesc(student.getId());
        for (Application app : existingApps) {
            SkillMatchService.SkillMatchResult match =
                    skillMatchService.computeMatch(student.getSkills(), app.getDrive().getRequiredSkills());
            app.setSkillMatchScore(match.score());
            appRepo.save(app);
        }

        return toProfileResponse(student);
    }

    public List<StudentDriveResponse> getAvailableDrives(String email) {
        StudentProfile student = getStudentByEmail(email);
        List<PlacementDrive> drives = driveRepo.findByActiveTrueOrderByDeadlineAsc();
        Map<Long, Application> myAppsByDrive = appRepo.findByStudentIdOrderByAppliedAtDesc(student.getId())
                .stream()
                .collect(Collectors.toMap(a -> a.getDrive().getId(), Function.identity(), (a, b) -> a));

        LocalDate today = LocalDate.now();
        return drives.stream().map(drive -> {
            boolean eligible = student.getCgpa() >= drive.getMinimumCgpa();
            String reason = eligible
                    ? String.format("Your CGPA (%.2f) meets the %.2f cutoff", student.getCgpa(), drive.getMinimumCgpa())
                    : String.format("Requires %.2f CGPA (Yours: %.2f)", drive.getMinimumCgpa(), student.getCgpa());

            SkillMatchService.SkillMatchResult match =
                    skillMatchService.computeMatch(student.getSkills(), drive.getRequiredSkills());

            Application existing = myAppsByDrive.get(drive.getId());
            long applicantsCount = appRepo.countByDriveId(drive.getId());

            return new StudentDriveResponse(
                    drive.getId(),
                    drive.getTitle(),
                    drive.getCompany(),
                    drive.getDescription(),
                    drive.getPackageLpa(),
                    drive.getPackageNumeric(),
                    drive.getLocation(),
                    drive.getJobType(),
                    drive.getMinimumCgpa(),
                    drive.getRequiredSkills(),
                    skillMatchService.parseSkills(drive.getRequiredSkills()),
                    drive.getDeadline(),
                    drive.isActive(),
                    drive.getDeadline().isBefore(today),
                    drive.getRecruiter().getUser().getName(),
                    drive.getCreatedAt(),
                    eligible,
                    reason,
                    match.score(),
                    match.matchedSkills(),
                    match.missingSkills(),
                    existing != null,
                    existing != null ? existing.getId() : null,
                    existing != null ? existing.getStatus() : null,
                    applicantsCount
            );
        }).toList();
    }

    @Transactional
    public ApplicationResponse applyToDrive(String email, Long driveId) {
        StudentProfile student = getStudentByEmail(email);
        PlacementDrive drive = driveRepo.findById(driveId)
                .orElseThrow(() -> new ResourceNotFoundException("Placement drive not found."));

        if (!drive.isActive()) {
            throw new BadRequestException("This placement drive is no longer accepting applications.");
        }
        if (drive.getDeadline().isBefore(LocalDate.now())) {
            throw new BadRequestException("The application deadline for this drive has passed.");
        }
        if (appRepo.existsByStudentIdAndDriveId(student.getId(), drive.getId())) {
            throw new BadRequestException("You have already applied to this placement drive.");
        }
        if (student.getCgpa() < drive.getMinimumCgpa()) {
            throw new BadRequestException(String.format(
                    "Not eligible: %s requires minimum %.2f CGPA, but your profile CGPA is %.2f.",
                    drive.getCompany(), drive.getMinimumCgpa(), student.getCgpa()));
        }

        SkillMatchService.SkillMatchResult match =
                skillMatchService.computeMatch(student.getSkills(), drive.getRequiredSkills());

        Application app = new Application(student, drive, ApplicationStatus.APPLIED,
                match.score(), null, null, null);
        app = appRepo.save(app);

        return toApplicationResponse(app);
    }

    public List<ApplicationResponse> getMyApplications(String email) {
        StudentProfile student = getStudentByEmail(email);
        return appRepo.findByStudentIdOrderByAppliedAtDesc(student.getId())
                .stream()
                .map(this::toApplicationResponse)
                .toList();
    }

    public ApplicationResponse toApplicationResponse(Application app) {
        StudentProfile s = app.getStudent();
        PlacementDrive d = app.getDrive();
        SkillMatchService.SkillMatchResult match =
                skillMatchService.computeMatch(s.getSkills(), d.getRequiredSkills());
        boolean eligible = s.getCgpa() >= d.getMinimumCgpa();

        return new ApplicationResponse(
                app.getId(),
                d.getId(),
                d.getTitle(),
                d.getCompany(),
                d.getPackageLpa(),
                d.getLocation(),
                d.getJobType(),
                d.getMinimumCgpa(),
                d.getDeadline(),
                s.getId(),
                s.getUser().getName(),
                s.getUser().getEmail(),
                s.getRollNumber(),
                s.getBranch(),
                s.getCgpa(),
                s.getSkills(),
                skillMatchService.parseSkills(s.getSkills()),
                s.getGraduationYear(),
                s.getPhone(),
                app.getStatus(),
                match.score(),
                match.matchedSkills(),
                match.missingSkills(),
                eligible,
                app.getInterviewDate(),
                app.getInterviewMode(),
                app.getRecruiterNotes(),
                app.getAppliedAt(),
                app.getUpdatedAt()
        );
    }

    private StudentProfileResponse toProfileResponse(StudentProfile s) {
        List<Application> apps = appRepo.findByStudentIdOrderByAppliedAtDesc(s.getId());
        long offers = apps.stream().filter(a -> a.getStatus() == ApplicationStatus.OFFERED).count();
        return new StudentProfileResponse(
                s.getId(),
                s.getUser().getId(),
                s.getUser().getName(),
                s.getUser().getEmail(),
                s.getRollNumber(),
                s.getBranch(),
                s.getCgpa(),
                s.getSkills(),
                skillMatchService.parseSkills(s.getSkills()),
                s.getGraduationYear(),
                s.getPhone(),
                s.getResumeLink(),
                apps.size(),
                offers
        );
    }

    private StudentProfile getStudentByEmail(String email) {
        return studentRepo.findByUserEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found."));
    }
}
