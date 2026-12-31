package com.kiet.placement.service;

import com.kiet.placement.dto.ApplicationDtos.ApplicationResponse;
import com.kiet.placement.dto.ApplicationDtos.UpdateStatusRequest;
import com.kiet.placement.dto.DriveDtos.CreateDriveRequest;
import com.kiet.placement.dto.DriveDtos.RecruiterDriveResponse;
import com.kiet.placement.exception.BadRequestException;
import com.kiet.placement.exception.ResourceNotFoundException;
import com.kiet.placement.model.*;
import com.kiet.placement.repository.ApplicationRepository;
import com.kiet.placement.repository.PlacementDriveRepository;
import com.kiet.placement.repository.RecruiterProfileRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class RecruiterService {

    private static final Pattern NUMBER_PATTERN = Pattern.compile("(\\d+(\\.\\d+)?)");

    private final RecruiterProfileRepository recruiterRepo;
    private final PlacementDriveRepository driveRepo;
    private final ApplicationRepository appRepo;
    private final SkillMatchService skillMatchService;
    private final StudentService studentService;

    public RecruiterService(RecruiterProfileRepository recruiterRepo,
                            PlacementDriveRepository driveRepo,
                            ApplicationRepository appRepo,
                            SkillMatchService skillMatchService,
                            StudentService studentService) {
        this.recruiterRepo = recruiterRepo;
        this.driveRepo = driveRepo;
        this.appRepo = appRepo;
        this.skillMatchService = skillMatchService;
        this.studentService = studentService;
    }

    public List<RecruiterDriveResponse> getMyDrives(String email) {
        RecruiterProfile recruiter = getRecruiterByEmail(email);
        return driveRepo.findByRecruiterIdOrderByCreatedAtDesc(recruiter.getId())
                .stream()
                .map(this::toRecruiterDriveResponse)
                .toList();
    }

    public String getRecruiterCompany(String email) {
        return getRecruiterByEmail(email).getCompanyName();
    }

    @Transactional
    public RecruiterDriveResponse createDrive(String email, CreateDriveRequest req) {
        RecruiterProfile recruiter = getRecruiterByEmail(email);
        double numericPkg = parsePackageNumeric(req.packageLpa());
        String location = (req.location() != null && !req.location().isBlank()) ? req.location().trim() : "Noida / Hybrid";
        String jobType = (req.jobType() != null && !req.jobType().isBlank()) ? req.jobType().trim() : "Full-Time";

        PlacementDrive drive = new PlacementDrive(
                recruiter,
                req.title().trim(),
                req.company().trim(),
                req.description() != null ? req.description().trim() : "",
                req.packageLpa().trim(),
                numericPkg,
                location,
                jobType,
                Math.round(req.minimumCgpa() * 100.0) / 100.0,
                req.requiredSkills().trim(),
                req.deadline(),
                true
        );
        drive = driveRepo.save(drive);
        return toRecruiterDriveResponse(drive);
    }

    @Transactional
    public RecruiterDriveResponse toggleDriveStatus(String email, Long driveId) {
        RecruiterProfile recruiter = getRecruiterByEmail(email);
        PlacementDrive drive = driveRepo.findById(driveId)
                .orElseThrow(() -> new ResourceNotFoundException("Placement drive not found."));
        if (!drive.getRecruiter().getId().equals(recruiter.getId())) {
            throw new BadRequestException("You can only manage drives posted by your account.");
        }
        drive.setActive(!drive.isActive());
        drive = driveRepo.save(drive);
        return toRecruiterDriveResponse(drive);
    }

    @Transactional
    public void deleteDrive(String email, Long driveId) {
        RecruiterProfile recruiter = getRecruiterByEmail(email);
        PlacementDrive drive = driveRepo.findById(driveId)
                .orElseThrow(() -> new ResourceNotFoundException("Placement drive not found."));
        if (!drive.getRecruiter().getId().equals(recruiter.getId())) {
            throw new BadRequestException("You can only delete drives posted by your account.");
        }
        appRepo.deleteByDriveId(driveId);
        driveRepo.delete(drive);
    }

    public List<ApplicationResponse> getApplicants(String email, Long driveId, ApplicationStatus status) {
        RecruiterProfile recruiter = getRecruiterByEmail(email);
        List<Application> apps;
        if (driveId != null) {
            PlacementDrive drive = driveRepo.findById(driveId)
                    .orElseThrow(() -> new ResourceNotFoundException("Placement drive not found."));
            if (!drive.getRecruiter().getId().equals(recruiter.getId())) {
                throw new BadRequestException("You can only view applicants for your own drives.");
            }
            apps = appRepo.findByDriveIdOrderByAppliedAtDesc(driveId);
        } else {
            apps = appRepo.findByDriveRecruiterIdOrderByAppliedAtDesc(recruiter.getId());
        }

        return apps.stream()
                .filter(a -> status == null || a.getStatus() == status)
                .map(studentService::toApplicationResponse)
                .toList();
    }

    @Transactional
    public ApplicationResponse updateApplicationStatus(String email, Long applicationId, UpdateStatusRequest req) {
        RecruiterProfile recruiter = getRecruiterByEmail(email);
        Application app = appRepo.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found."));

        if (!app.getDrive().getRecruiter().getId().equals(recruiter.getId())) {
            throw new BadRequestException("You can only update applications for your own drives.");
        }

        if (req.status() == ApplicationStatus.INTERVIEW_SCHEDULED) {
            if (req.interviewDate() == null) {
                throw new BadRequestException("Please provide an interview date & time.");
            }
            app.setInterviewDate(req.interviewDate());
            app.setInterviewMode(req.interviewMode() != null && !req.interviewMode().isBlank()
                    ? req.interviewMode().trim() : "Online (Video Call)");
        }

        app.setStatus(req.status());
        if (req.recruiterNotes() != null) {
            app.setRecruiterNotes(req.recruiterNotes().trim());
        }
        app.setUpdatedAt(LocalDateTime.now());
        app = appRepo.save(app);

        return studentService.toApplicationResponse(app);
    }

    public RecruiterDriveResponse toRecruiterDriveResponse(PlacementDrive d) {
        long total = appRepo.countByDriveId(d.getId());
        long shortlisted = appRepo.countByDriveIdAndStatus(d.getId(), ApplicationStatus.SHORTLISTED)
                + appRepo.countByDriveIdAndStatus(d.getId(), ApplicationStatus.INTERVIEW_SCHEDULED);
        long offered = appRepo.countByDriveIdAndStatus(d.getId(), ApplicationStatus.OFFERED);

        return new RecruiterDriveResponse(
                d.getId(),
                d.getTitle(),
                d.getCompany(),
                d.getDescription(),
                d.getPackageLpa(),
                d.getPackageNumeric(),
                d.getLocation(),
                d.getJobType(),
                d.getMinimumCgpa(),
                d.getRequiredSkills(),
                skillMatchService.parseSkills(d.getRequiredSkills()),
                d.getDeadline(),
                d.isActive(),
                d.getRecruiter().getUser().getName(),
                d.getRecruiter().getUser().getEmail(),
                d.getCreatedAt(),
                total,
                shortlisted,
                offered
        );
    }

    private double parsePackageNumeric(String pkgText) {
        if (pkgText == null) return 0.0;
        Matcher m = NUMBER_PATTERN.matcher(pkgText.replace(",", ""));
        if (m.find()) {
            try {
                return Double.parseDouble(m.group(1));
            } catch (NumberFormatException ignored) {
                return 0.0;
            }
        }
        return 0.0;
    }

    private RecruiterProfile getRecruiterByEmail(String email) {
        return recruiterRepo.findByUserEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("Recruiter profile not found."));
    }
}
