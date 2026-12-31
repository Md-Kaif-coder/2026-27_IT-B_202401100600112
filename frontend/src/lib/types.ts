export type Role = "STUDENT" | "RECRUITER" | "ADMIN";

export type ApplicationStatus =
  | "APPLIED"
  | "SHORTLISTED"
  | "INTERVIEW_SCHEDULED"
  | "OFFERED"
  | "REJECTED";

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: Role;
  subtitle: string;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export interface StudentProfile {
  id: number;
  userId: number;
  name: string;
  email: string;
  rollNumber: string;
  branch: string;
  cgpa: number;
  skills: string;
  skillList: string[];
  graduationYear: number;
  phone: string;
  resumeLink: string;
  totalApplications: number;
  offersCount: number;
}

export interface StudentDrive {
  id: number;
  title: string;
  company: string;
  description: string;
  packageLpa: string;
  packageNumeric: number;
  location: string;
  jobType: string;
  minimumCgpa: number;
  requiredSkills: string;
  requiredSkillList: string[];
  deadline: string;
  active: boolean;
  deadlinePassed: boolean;
  recruiterName: string;
  createdAt: string;
  eligible: boolean;
  eligibilityReason: string;
  skillMatchScore: number;
  matchedSkills: string[];
  missingSkills: string[];
  alreadyApplied: boolean;
  applicationId: number | null;
  applicationStatus: ApplicationStatus | null;
  totalApplicants: number;
}

export interface RecruiterDrive {
  id: number;
  title: string;
  company: string;
  description: string;
  packageLpa: string;
  packageNumeric: number;
  location: string;
  jobType: string;
  minimumCgpa: number;
  requiredSkills: string;
  requiredSkillList: string[];
  deadline: string;
  active: boolean;
  recruiterName: string;
  recruiterEmail: string;
  createdAt: string;
  totalApplicants: number;
  shortlistedCount: number;
  offeredCount: number;
}

export interface ApplicationRecord {
  id: number;
  driveId: number;
  driveTitle: string;
  company: string;
  packageLpa: string;
  location: string;
  jobType: string;
  minimumCgpa: number;
  deadline: string;
  studentId: number;
  studentName: string;
  studentEmail: string;
  studentRollNumber: string;
  studentBranch: string;
  studentCgpa: number;
  studentSkills: string;
  studentSkillList: string[];
  graduationYear: number;
  studentPhone: string;
  status: ApplicationStatus;
  skillMatchScore: number;
  matchedSkills: string[];
  missingSkills: string[];
  eligible: boolean;
  interviewDate: string | null;
  interviewMode: string | null;
  recruiterNotes: string | null;
  appliedAt: string;
  updatedAt: string;
}

export interface BranchStat {
  branch: string;
  totalStudents: number;
  placedStudents: number;
  placementRate: number;
  averageCgpa: number;
}

export interface StatusStat {
  status: string;
  count: number;
}

export interface DriveStat {
  driveId: number;
  company: string;
  title: string;
  packageLpa: string;
  applicants: number;
  offers: number;
}

export interface AdminOverview {
  totalStudents: number;
  placedStudents: number;
  totalRecruiters: number;
  totalDrives: number;
  activeDrives: number;
  totalApplications: number;
  offersMade: number;
  placementPercentage: number;
  highestPackageLpa: string;
  averageOfferedPackageLpa: string;
  branchStats: BranchStat[];
  statusStats: StatusStat[];
  topDrives: DriveStat[];
}

export interface AdminStudentRow {
  id: number;
  name: string;
  email: string;
  rollNumber: string;
  branch: string;
  cgpa: number;
  graduationYear: number;
  skills: string;
  skillList: string[];
  applicationsCount: number;
  placed: boolean;
  placedCompany: string | null;
  placedPackage: string | null;
}

export interface AdminRecruiterRow {
  id: number;
  name: string;
  email: string;
  companyName: string;
  designation: string;
  phone: string;
  drivesPosted: number;
  totalApplicants: number;
  offersMade: number;
}
