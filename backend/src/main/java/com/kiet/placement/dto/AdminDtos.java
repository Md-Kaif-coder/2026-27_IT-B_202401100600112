package com.kiet.placement.dto;

import java.util.List;

public class AdminDtos {

    public record BranchStat(
        String branch,
        long totalStudents,
        long placedStudents,
        double placementRate,
        double averageCgpa
    ) {}

    public record StatusStat(
        String status,
        long count
    ) {}

    public record DriveStat(
        Long driveId,
        String company,
        String title,
        String packageLpa,
        long applicants,
        long offers
    ) {}

    public record AdminOverviewResponse(
        long totalStudents,
        long placedStudents,
        long totalRecruiters,
        long totalDrives,
        long activeDrives,
        long totalApplications,
        long offersMade,
        double placementPercentage,
        String highestPackageLpa,
        String averageOfferedPackageLpa,
        List<BranchStat> branchStats,
        List<StatusStat> statusStats,
        List<DriveStat> topDrives
    ) {}

    public record AdminStudentRow(
        Long id,
        String name,
        String email,
        String rollNumber,
        String branch,
        Double cgpa,
        Integer graduationYear,
        String skills,
        List<String> skillList,
        long applicationsCount,
        boolean placed,
        String placedCompany,
        String placedPackage
    ) {}

    public record AdminRecruiterRow(
        Long id,
        String name,
        String email,
        String companyName,
        String designation,
        String phone,
        long drivesPosted,
        long totalApplicants,
        long offersMade
    ) {}
}
