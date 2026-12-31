# PlaceTrack — Student Placement Management System

A clean, lightweight, full-stack **Student Placement Management System** built specifically for a college practical exam demo. Runs completely locally out-of-the-box with **zero Docker, Kafka, Redis, AWS S3, or external AI API keys**.

## Tech Stack
- **Backend:** Java 21, Spring Boot 3.4, Spring Web, Spring Data JPA, Spring Security + JWT (`jjwt`), Jakarta Validation
- **Database:** H2 in-memory database (auto-seeded on startup via `DataInitializer`, H2 console at `http://localhost:8080/h2-console`)
- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Lucide Icons

---

## Demo Credentials (Pre-seeded on Startup)
Quick-fill buttons are built directly into the **Login** page so the examiner can switch roles in one click:

| Role | Email | Password | Seeded Profile |
| --- | --- | --- | --- |
| **Student** | `student@kiet.edu` | `pass123` | Aarav Sharma (CSE • 8.20 CGPA) |
| **Recruiter** | `recruiter@tcs.com` | `pass123` | Priya Nair (TCS Campus Recruiter) |
| **Placement Officer / Admin** | `admin@kiet.edu` | `pass123` | Dr. Rajesh Verma (T&P Cell) |

Additional seeded accounts (all password `pass123`): `recruiter@infosys.com`, `recruiter@amazon.com`, `recruiter@google.com`, and 9 extra students across CSE, IT, AI & DS, ECE, and ME.

---

## Key Features
1. **JWT Authentication & RBAC**
   - Self-registration for Students and Recruiters, protected routes on both backend (`@PreAuthorize`) and frontend.
2. **Student Dashboard (`/student`)**
   - Browse active placement drives (TCS, Infosys, Amazon, Google).
   - **Automatic Eligibility Engine:** Compares student CGPA vs drive `minimumCgpa` with green **Eligible** / red **Not Eligible** badges and locks Apply when ineligible (also enforced server-side).
   - **Smart Skill Match Score:** Lightweight rule-based percentage overlap engine with alias handling (`ReactJS` ↔ `React`, `PostgreSQL`/`MySQL` ↔ `SQL`, `SpringBoot` ↔ `Spring Boot`, `DSA` ↔ `Data Structures`), showing **matched** and **missing** skills.
   - One-click **Apply** and visual **Application Status Tracker** (`APPLIED`, `SHORTLISTED`, `INTERVIEW_SCHEDULED`, `OFFERED`, `REJECTED`).
   - Edit Profile (Name, Branch, CGPA, Skills, Graduation Year) — instantly recalculates eligibility and match scores! *(Demo tip: raise Aarav's CGPA from `8.20` to `8.80` to unlock Google SWE!)*
3. **Recruiter Dashboard (`/recruiter`)**
   - Post new placement drives with required skill tags, CGPA cutoff, package, and deadline.
   - Toggle drives Active/Closed or delete drives.
   - Filter applicants by Drive, Status, or keyword, view Skill Match % badge, and update status: **Shortlist**, **Schedule Interview** (date/time + mode + notes modal), **Send Offer**, **Reject**.
4. **Placement Officer / Admin Dashboard (`/admin`)**
   - KPI cards: Total Students, Total Drives, Applications, Offers Made, **Placement %**, Highest & Average Offered Package.
   - Visual **Branch-wise Placement Stats** and **Application Status Pipeline** bar charts.
   - Manage all Students, Recruiters, Placement Drives, and Applications.

---

## Project Structure
```text
placement-management-system/
├── backend/    # Spring Boot 3.4 + Java 21 + H2 + JWT (port 8080)
├── frontend/   # Next.js 15 + React + Tailwind + Lucide (port 3000)
└── README.md
```

---

## How to Run Locally

Open **two terminals**:

### 1. Start the Backend (`http://localhost:8080`)
```powershell
cd e:\placement-management-system\backend
mvn spring-boot:run
```
- API Health Check: `http://localhost:8080/api/health`
- H2 Console: `http://localhost:8080/h2-console`
  - JDBC URL: `jdbc:h2:mem:placementdb`
  - Username: `sa`
  - Password: *(leave blank)*

### 2. Start the Frontend (`http://localhost:3000`)
```powershell
cd e:\placement-management-system\frontend
pnpm dev
```
*(Or `npm run dev` if you prefer npm.)*

Open **`http://localhost:3000`** in your browser — it automatically redirects to the Login page with one-click demo credential buttons.

---

## API Overview
- **Auth:** `POST /api/auth/login`, `POST /api/auth/register`, `GET /api/auth/me`
- **Student:** `GET /api/student/profile`, `PUT /api/student/profile`, `GET /api/student/drives`, `POST /api/student/applications`, `GET /api/student/applications`
- **Recruiter:** `GET /api/recruiter/profile`, `GET /api/recruiter/drives`, `POST /api/recruiter/drives`, `PATCH /api/recruiter/drives/{id}/toggle`, `DELETE /api/recruiter/drives/{id}`, `GET /api/recruiter/applicants`, `PATCH /api/recruiter/applications/{id}/status`
- **Admin:** `GET /api/admin/overview`, `GET /api/admin/students`, `GET /api/admin/recruiters`, `GET /api/admin/drives`, `GET /api/admin/applications`, `PATCH /api/admin/drives/{id}/toggle`, `DELETE /api/admin/drives/{id}`
