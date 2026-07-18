# AcademiaX – Smart Learning and Academic Management System

Production-style Spring Boot backend for a college academic management system.

---

## Tech Stack

- Java 17, Spring Boot 3.3.4
- Spring Security + JWT (jjwt 0.12.6)
- Spring Data JPA (Hibernate) + MySQL 8
- Maven
- Lombok

---

## 1. Prerequisites

- JDK 17+
- MySQL 8 running locally (or update `application.properties`)
- Maven 3.8+ (or use the Eclipse-bundled Maven)
- Eclipse IDE (Import → Existing Maven Project)

## 2. Database Setup

The app auto-creates the schema (`spring.jpa.hibernate.ddl-auto=update`) and the
database itself (`createDatabaseIfNotExist=true`) on first run. You only need
MySQL running with the credentials in `application.properties`:

```
spring.datasource.url=jdbc:mysql://localhost:3306/academiax_db?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true
spring.datasource.username=root
spring.datasource.password=root
```

Update username/password to match your local MySQL instance.

## 3. Running the Project

### Eclipse
1. File → Import → Maven → Existing Maven Projects → select the `academiax` folder.
2. Wait for Maven to resolve dependencies (right-click project → Maven → Update Project).
3. Run `AcademiaxApplication.java` as a Java Application.

### Command line
```
cd academiax
mvn clean spring-boot:run
```

The API will be available at `http://localhost:8080`.

## 4. Default Admin Account

On first startup, `DataSeeder` automatically creates:
- The 3 roles: `ROLE_ADMIN`, `ROLE_FACULTY`, `ROLE_STUDENT`
- The 7 departments: CSE, IT, ECE, EEE, AIML, MECH, CIVIL
- A default Admin user:
  - **Email:** `admin@academiax.com`
  - **Password:** `Admin@123`

Use this account to log in first and create Faculty/Student accounts via the Admin APIs.

## 5. Authentication Flow

1. `POST /api/auth/login` with email/password → returns a JWT.
2. Send the JWT on every subsequent request:
   `Authorization: Bearer <token>`
3. `GET /api/auth/me` returns the currently authenticated user.

## 6. Roll Number Auto-Generation

When Admin creates a Student, the roll number is **never supplied manually**.
`RollNumberGenerator` inspects existing roll numbers for that student's
department and computes the next sequence:

| Department | Prefix | Example    |
|------------|--------|------------|
| CSE        | CS     | CS001      |
| IT         | IT     | IT001      |
| ECE        | EC     | EC001      |
| EEE        | EE     | EE001      |
| AIML       | AI     | AI001      |
| MECH       | ME     | ME001      |
| CIVIL      | CI     | CI001      |

## 7. Standard API Response Format

**Success**
```json
{
  "success": true,
  "message": "Student created successfully",
  "data": { }
}
```

**Error**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": ["Email is required"]
}
```

## 8. Postman Collection

Import `postman/AcademiaX.postman_collection.json` into Postman or Talend API
Tester. It includes requests for Auth, Departments, Students, Faculty,
Courses, Course Assignments, Enrollments, Attendance, Study Materials,
Quizzes, Timetable, Announcements, and Dashboards, with sample bodies.

Set the collection variable `baseUrl` (default `http://localhost:8080`) and
`token` (populated automatically after a successful login request, via a
small test script on the Login request).

## 9. A Note on Compilation

This project was generated file-by-file in a sandboxed environment without
access to Maven Central, so it could not be compiled end-to-end here. It has
been carefully written and manually reviewed for consistency (package
declarations, imports, method signatures, entity relationships), following
standard Spring Boot 3.x / Spring Security 6.x / Jakarta EE conventions.
**Please run `mvn clean install` locally (or build in Eclipse) as your first
step**, and let me know if any compiler errors come up — I can fix them
immediately since I have full visibility into every file.

## 10. Project Structure

```
com.academiax
 ├── config          → SecurityConfig, CorsConfig, JpaAuditingConfig, DataSeeder
 ├── security        → JwtUtil, JwtAuthenticationFilter, UserPrincipal, CustomUserDetailsService
 ├── controller       → REST controllers (12)
 ├── service          → Service interfaces (10)
 ├── service.impl     → Service implementations (10)
 ├── repository       → Spring Data JPA repositories (16)
 ├── entity           → JPA entities (16)
 ├── dto.request      → Request DTOs (15)
 ├── dto.response     → Response DTOs (18)
 ├── exception        → Custom exceptions + GlobalExceptionHandler
 ├── util             → ApiResponse, SecurityUtil, RollNumberGenerator
 └── constant         → RoleType, DepartmentCode, AttendanceStatus, MaterialType, UserStatus
```
