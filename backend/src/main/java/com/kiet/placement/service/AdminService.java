package com.kiet.placement.service;

import com.kiet.placement.dto.AdminDtos.*;
import com.kiet.placement.dto.ApplicationDtos.ApplicationResponse;
import com.kiet.placement.dto.DriveDtos.RecruiterDriveResponse;
import com.kiet.placement.exception.ResourceNotFoundException;
import com.kiet.placement.model.*;
import com.kiet.placement.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class AdminService {

    private final StudentProfileRepository studentRepo;
    private final RecruiterProfileRepository recruiterRepo;
    private final PlacementDriveRepository driveRepo;
    private final ApplicationRepository appRepo;
    private final SkillMatchService skillMatchService;
    private final RecruiterService recruiterService;
    private final StudentService studentService;

    public AdminService(StudentProfileRepository studentRepo,
                        RecruiterProfileRepository recruiterRepo,
                        PlacementDriveRepository driveRepo,
                        ApplicationRepository appRepo,
                        SkillMatchService skillMatchService,
                        RecruiterService recruiterService,
                        StudentService studentService) {
        this.studentRepo = studentRepo;
        this.recruiterRepo = recruiterRepo;
        this.driveRepo = driveRepo;
        this.appRepo = appRepo;
        this.skillMatchService = skillMatchService;
        this.recruiterService = recruiterService;
        this.studentService = studentService;
    }

    public AdminOverviewResponse getOverview() {
        List<StudentProfile> students = studentRepo.findAll();
        List<RecruiterProfile> recruiters = recruiterRepo.findAll();
        List<PlacementDrive> drives = driveRepo.findAll();
        List<Application> apps = appRepo.findAll();

        List<Application> offeredApps = apps.stream()
                .filter(a -> a.getStatus() == ApplicationStatus.OFFERED)
                .toList();

        Set<Long> placedStudentIds = offeredApps.stream()
                .map(a -> a.getStudent().getId())
                .collect(Collectors.toSet());

        long totalStudents = students.size();
        long placedCount = placedStudentIds.size();
        double placementPct = totalStudents == 0 ? 0.0
                : Math.round(((double) placedCount / totalStudents) * 1000.0) / 10.0;

        long activeDrives = drives.stream().filter(PlacementDrive::isActive).count();

        double highestPkg = offeredApps.stream()
                .mapToDouble(a -> a.getDrive().getPackageNumeric() != null ? a.getDrive().getPackageNumeric() : 0.0)
                .max().orElse(0.0);

        double avgOffered = offeredApps.isEmpty() ? 0.0
                : offeredApps.stream()
                .mapToDouble(a -> a.getDrive().getPackageNumeric() != null ? a.getDrive().getPackageNumeric() : 0.0)
                .average().orElse(0.0);

        // Branch-wise stats
        Map<String, List<StudentProfile>> byBranch = students.stream()
                .collect(Collectors.groupingBy(StudentProfile::getBranch));

        List<BranchStat> branchStats = byBranch.entrySet().stream()
                .map(e -> {
                    String branch = e.getKey();
                    List<StudentProfile> list = e.getValue();
                    long total = list.size();
                    long placed = list.stream().filter(s -> placedStudentIds.contains(s.getId())).count();
                    double rate = total == 0 ? 0.0 : Math.round(((double) placed / total) * 1000.0) / 10.0;
                    double avgCgpa = Math.round(list.stream().mapToDouble(StudentProfile::getCgpa).average().orElse(0.0) * 100.0) / 100.0;
                    return new BranchStat(branch, total, placed, rate, avgCgpa);
                })
                .sorted(Comparator.comparing(BranchStat::placementRate).reversed())
                .toList();

        // Status-wise stats
        Map<ApplicationStatus, Long> statusCounts = apps.stream()
                .collect(Collectors.groupingBy(Application::getStatus, Collectors.counting()));

        List<StatusStat> statusStats = Arrays.stream(ApplicationStatus.values())
                .map(st -> new StatusStat(st.name(), statusCounts.getOrDefault(st, 0L)))
                .toList();

        // Top drives
        List<DriveStat> topDrives = drives.stream()
                .map(d -> new DriveStat(
                        d.getId(),
                        d.getCompany(),
                        d.getTitle(),
                        d.getPackageLpa(),
                        apps.stream().filter(a -> a.getDrive().getId().equals(d.getId())).count(),
                        apps.stream().filter(a -> a.getDrive().getId().equals(d.getId()) && a.getStatus() == ApplicationStatus.OFFERED).count()
                ))
                .sorted(Comparator.comparingLong(DriveStat::applicants).reversed())
                .limit(6)
                .toList();

        return new AdminOverviewResponse(
                totalStudents,
                placedCount,
                recruiters.size(),
                drives.size(),
                activeDrives,
                apps.size(),
                offeredApps.size(),
                placementPct,
                highestPkg > 0 ? formatLpa(highestPkg) : "—",
                avgOffered > 0 ? formatLpa(avgOffered) : "—",
                branchStats,
                statusStats,
                topDrives
        );
    }

    public List<AdminStudentRow> getAllStudents() {
        List<StudentProfile> students = studentRepo.findAll();
        List<Application> apps = appRepo.findAll();

        return students.stream().map(s -> {
            List<Application> studentApps = apps.stream()
                    .filter(a -> a.getStudent().getId().equals(s.getId()))
                    .toList();
            Optional<Application> bestOffer = studentApps.stream()
                    .filter(a -> a.getStatus() == ApplicationStatus.OFFERED)
                    .max(Comparator.comparingDouble(a -> a.getDrive().getPackageNumeric() != null ? a.getDrive().getPackageNumeric() : 0.0));

            return new AdminStudentRow(
                    s.getId(),
                    s.getUser().getName(),
                    s.getUser().getEmail(),
                    s.getRollNumber(),
                    s.getBranch(),
                    s.getCgpa(),
                    s.getGraduationYear(),
                    s.getSkills(),
                    skillMatchService.parseSkills(s.getSkills()),
                    studentApps.size(),
                    bestOffer.isPresent(),
                    bestOffer.map(a -> a.getDrive().getCompany()).orElse(null),
                    bestOffer.map(a -> a.getDrive().getPackageLpa()).orElse(null)
            );
        }).sorted(Comparator.comparing(AdminStudentRow::cgpa).reversed()).toList();
    }

    public List<AdminRecruiterRow> getAllRecruiters() {
        List<RecruiterProfile> recruiters = recruiterRepo.findAll();
        List<PlacementDrive> drives = driveRepo.findAll();
        List<Application> apps = appRepo.findAll();

        return recruiters.stream().map(r -> {
            Set<Long> driveIds = drives.stream()
                    .filter(d -> d.getRecruiter().getId().equals(r.getId()))
                    .map(PlacementDrive::getId)
                    .collect(Collectors.toSet());
            long totalApps = apps.stream().filter(a -> driveIds.contains(a.getDrive().getId())).count();
            long offers = apps.stream()
                    .filter(a -> driveIds.contains(a.getDrive().getId()) && a.getStatus() == ApplicationStatus.OFFERED)
                    .count();

            return new AdminRecruiterRow(
                    r.getId(),
                    r.getUser().getName(),
                    r.getUser().getEmail(),
                    r.getCompanyName(),
                    r.getDesignation(),
                    r.getPhone(),
                    driveIds.size(),
                    totalApps,
                    offers
            );
        }).toList();
    }

    public List<RecruiterDriveResponse> getAllDrives() {
        return driveRepo.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(recruiterService::toRecruiterDriveResponse)
                .toList();
    }

    public List<ApplicationResponse> getAllApplications() {
        return appRepo.findAllByOrderByAppliedAtDesc()
                .stream()
                .map(studentService::toApplicationResponse)
                .toList();
    }

    @Transactional
    public RecruiterDriveResponse toggleDrive(Long driveId) {
        PlacementDrive drive = driveRepo.findById(driveId)
                .orElseThrow(() -> new ResourceNotFoundException("Placement drive not found."));
        drive.setActive(!drive.isActive());
        drive = driveRepo.save(drive);
        return recruiterService.toRecruiterDriveResponse(drive);
    }

    @Transactional
    public void deleteDrive(Long driveId) {
        if (!driveRepo.existsById(driveId)) {
            throw new ResourceNotFoundException("Placement drive not found.");
        }
        appRepo.deleteByDriveId(driveId);
        driveRepo.deleteById(driveId);
    }

    private String formatLpa(double val) {
        if (val == Math.floor(val)) {
            return String.format("%.0f LPA", val);
        }
        return String.format("%.1f LPA", val);
    }
}
