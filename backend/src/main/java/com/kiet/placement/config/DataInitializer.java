package com.kiet.placement.config;

import com.kiet.placement.model.*;
import com.kiet.placement.repository.*;
import com.kiet.placement.service.SkillMatchService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepo;
    private final StudentProfileRepository studentRepo;
    private final RecruiterProfileRepository recruiterRepo;
    private final PlacementDriveRepository driveRepo;
    private final ApplicationRepository appRepo;
    private final PasswordEncoder passwordEncoder;
    private final SkillMatchService skillMatchService;

    public DataInitializer(UserRepository userRepo,
                           StudentProfileRepository studentRepo,
                           RecruiterProfileRepository recruiterRepo,
                           PlacementDriveRepository driveRepo,
                           ApplicationRepository appRepo,
                           PasswordEncoder passwordEncoder,
                           SkillMatchService skillMatchService) {
        this.userRepo = userRepo;
        this.studentRepo = studentRepo;
        this.recruiterRepo = recruiterRepo;
        this.driveRepo = driveRepo;
        this.appRepo = appRepo;
        this.passwordEncoder = passwordEncoder;
        this.skillMatchService = skillMatchService;
    }

    @Override
    public void run(String... args) {
        if (userRepo.count() > 0) return;

        String demoPass = passwordEncoder.encode("pass123");

        // ===== 1. Placement Officer (Admin) =====
        userRepo.save(new User("Dr. Rajesh Verma", "admin@kiet.edu", demoPass, Role.ADMIN));

        // ===== 2. Recruiters =====
        RecruiterProfile tcsRecruiter = recruiterRepo.save(new RecruiterProfile(
                userRepo.save(new User("Priya Nair", "recruiter@tcs.com", demoPass, Role.RECRUITER)),
                "TCS", "Lead Campus Recruiter", "+91-9810011223"
        ));
        RecruiterProfile infosysRecruiter = recruiterRepo.save(new RecruiterProfile(
                userRepo.save(new User("Vikram Kulkarni", "recruiter@infosys.com", demoPass, Role.RECRUITER)),
                "Infosys", "Senior Talent Partner", "+91-9820022334"
        ));
        RecruiterProfile amazonRecruiter = recruiterRepo.save(new RecruiterProfile(
                userRepo.save(new User("Ananya Mehta", "recruiter@amazon.com", demoPass, Role.RECRUITER)),
                "Amazon", "University Recruiting Lead", "+91-9830033445"
        ));
        RecruiterProfile googleRecruiter = recruiterRepo.save(new RecruiterProfile(
                userRepo.save(new User("Rohan Kapoor", "recruiter@google.com", demoPass, Role.RECRUITER)),
                "Google", "Software Engineering Recruiter", "+91-9840044556"
        ));

        // ===== 3. Students =====
        // Primary demo account: student@kiet.edu / pass123
        StudentProfile aarav = studentRepo.save(new StudentProfile(
                userRepo.save(new User("Aarav Sharma", "student@kiet.edu", demoPass, Role.STUDENT)),
                "2200290100014", "CSE", 8.20,
                "Java, Spring Boot, React, SQL, Git, DSA, REST APIs", 2026, "+91-9876500001"
        ));
        StudentProfile diaya = studentRepo.save(new StudentProfile(
                userRepo.save(new User("Diya Patel", "diya.patel@kiet.edu", demoPass, Role.STUDENT)),
                "2200290100042", "CSE", 9.15,
                "Python, Java, DSA, System Design, AWS, Docker, SQL, Go", 2026, "+91-9876500002"
        ));
        StudentProfile kabir = studentRepo.save(new StudentProfile(
                userRepo.save(new User("Kabir Verma", "kabir.verma@kiet.edu", demoPass, Role.STUDENT)),
                "2200290130021", "IT", 7.85,
                "JavaScript, TypeScript, React, Next.js, Node.js, MongoDB, SQL, Git", 2026, "+91-9876500003"
        ));
        StudentProfile sneha = studentRepo.save(new StudentProfile(
                userRepo.save(new User("Sneha Gupta", "sneha.gupta@kiet.edu", demoPass, Role.STUDENT)),
                "2200290130058", "IT", 8.65,
                "Java, Spring Boot, Microservices, SQL, Docker, Kafka, DSA", 2026, "+91-9876500004"
        ));
        StudentProfile arjun = studentRepo.save(new StudentProfile(
                userRepo.save(new User("Arjun Singh", "arjun.singh@kiet.edu", demoPass, Role.STUDENT)),
                "2200290310019", "ECE", 7.20,
                "C++, Python, SQL, Embedded Systems, Git, DSA", 2026, "+91-9876500005"
        ));
        StudentProfile meera = studentRepo.save(new StudentProfile(
                userRepo.save(new User("Meera Iyer", "meera.iyer@kiet.edu", demoPass, Role.STUDENT)),
                "2200291530008", "AI & DS", 8.95,
                "Python, Machine Learning, SQL, TensorFlow, FastAPI, DSA, Statistics", 2026, "+91-9876500006"
        ));
        StudentProfile rohit = studentRepo.save(new StudentProfile(
                userRepo.save(new User("Rohit Yadav", "rohit.yadav@kiet.edu", demoPass, Role.STUDENT)),
                "2200290400033", "ME", 6.80,
                "Python, SQL, Excel, AutoCAD, SolidWorks", 2026, "+91-9876500007"
        ));
        StudentProfile ishita = studentRepo.save(new StudentProfile(
                userRepo.save(new User("Ishita Bansal", "ishita.bansal@kiet.edu", demoPass, Role.STUDENT)),
                "2200290100077", "CSE", 7.60,
                "Java, React, HTML, CSS, JavaScript, SQL, Git", 2026, "+91-9876500008"
        ));
        StudentProfile dev = studentRepo.save(new StudentProfile(
                userRepo.save(new User("Dev Malhotra", "dev.malhotra@kiet.edu", demoPass, Role.STUDENT)),
                "2200290310062", "ECE", 8.05,
                "Java, Python, SQL, AWS, Linux, DSA", 2026, "+91-9876500009"
        ));
        StudentProfile nisha = studentRepo.save(new StudentProfile(
                userRepo.save(new User("Nisha Tiwari", "nisha.tiwari@kiet.edu", demoPass, Role.STUDENT)),
                "2200291530025", "AI & DS", 8.40,
                "Python, SQL, React, Machine Learning, Git, REST APIs, Docker", 2026, "+91-9876500010"
        ));

        // ===== 4. Placement Drives =====
        LocalDate today = LocalDate.now();

        PlacementDrive tcsDigital = driveRepo.save(new PlacementDrive(
                tcsRecruiter,
                "TCS Digital - Software Developer",
                "TCS",
                "Work on enterprise cloud transformation, Java microservices, and modern web applications across global client engagements.",
                "7.5 LPA", 7.5, "Noida / Pan-India", "Full-Time",
                6.5, "Java, SQL, DSA, Git, Spring Boot, REST APIs",
                today.plusDays(18), true
        ));

        PlacementDrive tcsPrime = driveRepo.save(new PlacementDrive(
                tcsRecruiter,
                "TCS Prime - Full Stack Engineer",
                "TCS",
                "High-impact product engineering role building scalable full-stack platforms with React, Java, and cloud-native tooling.",
                "9.0 LPA", 9.0, "Bangalore / Hyderabad", "Full-Time",
                7.5, "Java, Spring Boot, React, TypeScript, SQL, Docker",
                today.plusDays(25), true
        ));

        PlacementDrive infosysSp = driveRepo.save(new PlacementDrive(
                infosysRecruiter,
                "Specialist Programmer",
                "Infosys",
                "Deep technical track focused on solving complex engineering problems, API design, and distributed backend systems.",
                "9.5 LPA", 9.5, "Pune / Bangalore", "Full-Time",
                7.0, "Java, Python, DSA, SQL, System Design, Spring Boot",
                today.plusDays(14), true
        ));

        PlacementDrive amazonSde = driveRepo.save(new PlacementDrive(
                amazonRecruiter,
                "Software Development Engineer I",
                "Amazon",
                "Design, build, and operate high-scale distributed services powering Amazon retail, logistics, and AWS customer experiences.",
                "28 LPA", 28.0, "Bangalore / Hyderabad", "Full-Time",
                8.0, "Java, DSA, System Design, AWS, SQL, Distributed Systems",
                today.plusDays(10), true
        ));

        PlacementDrive googleSwe = driveRepo.save(new PlacementDrive(
                googleRecruiter,
                "Software Engineer - University Grad",
                "Google",
                "Join Google core engineering teams working on Search, Cloud, AI infrastructure, and next-generation developer platforms.",
                "42 LPA", 42.0, "Bangalore / Gurgaon", "Full-Time",
                8.5, "DSA, Python, C++, System Design, Go, Machine Learning",
                today.plusDays(21), true
        ));

        PlacementDrive wiproTurbo = driveRepo.save(new PlacementDrive(
                infosysRecruiter,
                "Data & Cloud Analyst Trainee",
                "Infosys",
                "Kickstart your analytics and cloud career working on ETL pipelines, BI reporting, and enterprise data modernization.",
                "6.2 LPA", 6.2, "Noida / Remote", "Full-Time",
                6.0, "Python, SQL, Excel, Git, AWS",
                today.plusDays(30), true
        ));

        // ===== 5. Seeded Applications =====
        // Demo student (Aarav Sharma, 8.20 CGPA) has 2 applications so My Applications tab looks rich immediately
        createApp(aarav, tcsDigital, ApplicationStatus.SHORTLISTED,
                null, null, "Strong Java & Spring Boot match. Cleared initial coding round.");
        createApp(aarav, infosysSp, ApplicationStatus.INTERVIEW_SCHEDULED,
                LocalDateTime.now().plusDays(3).withHour(11).withMinute(0).withSecond(0).withNano(0),
                "Online (Google Meet)", "Technical Round 1 — focus on DSA & Spring Boot APIs.");

        // Other students across TCS, Infosys, Amazon, Google
        createApp(diaya, googleSwe, ApplicationStatus.OFFERED,
                LocalDateTime.now().minusDays(4).withHour(14).withMinute(30).withSecond(0).withNano(0),
                "Online (Google Meet)", "Outstanding problem-solving & system design. Offer letter issued.");
        createApp(diaya, amazonSde, ApplicationStatus.INTERVIEW_SCHEDULED,
                LocalDateTime.now().plusDays(2).withHour(15).withMinute(0).withSecond(0).withNano(0),
                "Online (Amazon Chime)", "Bar raiser round scheduled.");

        createApp(sneha, tcsPrime, ApplicationStatus.OFFERED,
                LocalDateTime.now().minusDays(2).withHour(10).withMinute(0).withSecond(0).withNano(0),
                "On-Campus (Block A Seminar Hall)", "Recommended for TCS Prime offer.");
        createApp(sneha, amazonSde, ApplicationStatus.SHORTLISTED,
                null, null, "Shortlisted after OA assessment.");

        createApp(kabir, tcsPrime, ApplicationStatus.INTERVIEW_SCHEDULED,
                LocalDateTime.now().plusDays(4).withHour(10).withMinute(30).withSecond(0).withNano(0),
                "On-Campus (T&P Cell Lab 2)", "Frontend & React architecture round.");
        createApp(kabir, tcsDigital, ApplicationStatus.OFFERED,
                LocalDateTime.now().minusDays(6).withHour(16).withMinute(0).withSecond(0).withNano(0),
                "Online (MS Teams)", "Selected for TCS Digital batch.");

        createApp(meera, googleSwe, ApplicationStatus.INTERVIEW_SCHEDULED,
                LocalDateTime.now().plusDays(5).withHour(12).withMinute(0).withSecond(0).withNano(0),
                "Online (Google Meet)", "ML & Algorithms interview scheduled.");
        createApp(meera, infosysSp, ApplicationStatus.OFFERED,
                LocalDateTime.now().minusDays(5).withHour(11).withMinute(0).withSecond(0).withNano(0),
                "Online", "Offered Specialist Programmer role.");

        createApp(arjun, tcsDigital, ApplicationStatus.APPLIED,
                null, null, null);
        createApp(arjun, wiproTurbo, ApplicationStatus.SHORTLISTED,
                null, null, "Good fundamentals in Python & SQL.");

        createApp(rohit, wiproTurbo, ApplicationStatus.APPLIED,
                null, null, null);

        createApp(ishita, tcsDigital, ApplicationStatus.REJECTED,
                LocalDateTime.now().minusDays(3).withHour(9).withMinute(30).withSecond(0).withNano(0),
                "On-Campus", "Did not meet DSA cutoff in technical round.");
        createApp(ishita, infosysSp, ApplicationStatus.APPLIED,
                null, null, null);

        createApp(dev, tcsPrime, ApplicationStatus.APPLIED,
                null, null, null);
        createApp(dev, amazonSde, ApplicationStatus.REJECTED,
                null, null, "Resume screening — needs stronger distributed systems projects.");

        createApp(nisha, tcsDigital, ApplicationStatus.OFFERED,
                LocalDateTime.now().minusDays(1).withHour(13).withMinute(0).withSecond(0).withNano(0),
                "On-Campus", "Offer accepted verbally during HR discussion.");
        createApp(nisha, amazonSde, ApplicationStatus.APPLIED,
                null, null, null);
    }

    private void createApp(StudentProfile student, PlacementDrive drive, ApplicationStatus status,
                           LocalDateTime interviewDate, String interviewMode, String notes) {
        int score = skillMatchService.computeMatch(student.getSkills(), drive.getRequiredSkills()).score();
        appRepo.save(new Application(student, drive, status, score, interviewDate, interviewMode, notes));
    }
}
