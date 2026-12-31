package com.kiet.placement.model;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "placement_drives")
public class PlacementDrive {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "recruiter_id", nullable = false)
    private RecruiterProfile recruiter;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false)
    private String company;

    @Column(length = 1500)
    private String description;

    @Column(nullable = false)
    private String packageLpa;

    @Column(nullable = false)
    private Double packageNumeric;

    @Column(nullable = false)
    private String location = "Bangalore / Hybrid";

    @Column(nullable = false)
    private String jobType = "Full-Time";

    @Column(nullable = false)
    private Double minimumCgpa;

    @Column(length = 1000, nullable = false)
    private String requiredSkills;

    @Column(nullable = false)
    private LocalDate deadline;

    @Column(nullable = false)
    private boolean active = true;

    @Column(nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public PlacementDrive() {}

    public PlacementDrive(RecruiterProfile recruiter, String title, String company, String description,
                          String packageLpa, Double packageNumeric, String location, String jobType,
                          Double minimumCgpa, String requiredSkills, LocalDate deadline, boolean active) {
        this.recruiter = recruiter;
        this.title = title;
        this.company = company;
        this.description = description;
        this.packageLpa = packageLpa;
        this.packageNumeric = packageNumeric;
        this.location = location;
        this.jobType = jobType;
        this.minimumCgpa = minimumCgpa;
        this.requiredSkills = requiredSkills;
        this.deadline = deadline;
        this.active = active;
        this.createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public RecruiterProfile getRecruiter() { return recruiter; }
    public void setRecruiter(RecruiterProfile recruiter) { this.recruiter = recruiter; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getCompany() { return company; }
    public void setCompany(String company) { this.company = company; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getPackageLpa() { return packageLpa; }
    public void setPackageLpa(String packageLpa) { this.packageLpa = packageLpa; }

    public Double getPackageNumeric() { return packageNumeric; }
    public void setPackageNumeric(Double packageNumeric) { this.packageNumeric = packageNumeric; }

    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }

    public String getJobType() { return jobType; }
    public void setJobType(String jobType) { this.jobType = jobType; }

    public Double getMinimumCgpa() { return minimumCgpa; }
    public void setMinimumCgpa(Double minimumCgpa) { this.minimumCgpa = minimumCgpa; }

    public String getRequiredSkills() { return requiredSkills; }
    public void setRequiredSkills(String requiredSkills) { this.requiredSkills = requiredSkills; }

    public LocalDate getDeadline() { return deadline; }
    public void setDeadline(LocalDate deadline) { this.deadline = deadline; }

    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
