package com.academiax.controller;

import com.academiax.dto.request.CourseAssignmentRequest;
import com.academiax.dto.request.CourseRequest;
import com.academiax.dto.request.EnrollmentRequest;
import com.academiax.dto.response.CourseAssignmentResponse;
import com.academiax.dto.response.CourseResponse;
import com.academiax.dto.response.EnrollmentResponse;
import com.academiax.service.CourseService;
import com.academiax.util.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/courses")
@RequiredArgsConstructor
public class CourseController {

    private final CourseService courseService;

    @PostMapping
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<CourseResponse>> create(@Valid @RequestBody CourseRequest request) {
        CourseResponse response = courseService.createCourse(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Course created successfully", response));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<CourseResponse>> update(@PathVariable Long id,
                                                                @Valid @RequestBody CourseRequest request) {
        CourseResponse response = courseService.updateCourse(id, request);
        return ResponseEntity.ok(ApiResponse.success("Course updated successfully", response));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<Object>> delete(@PathVariable Long id) {
        courseService.deleteCourse(id);
        return ResponseEntity.ok(ApiResponse.success("Course deleted successfully"));
    }

    @GetMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<CourseResponse>> getById(@PathVariable Long id) {
        CourseResponse response = courseService.getCourseById(id);
        return ResponseEntity.ok(ApiResponse.success("Course retrieved successfully", response));
    }

    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<List<CourseResponse>>> filter(
            @RequestParam(required = false) Long departmentId,
            @RequestParam(required = false) Integer semester) {
        List<CourseResponse> response = courseService.filterCourses(departmentId, semester);
        return ResponseEntity.ok(ApiResponse.success("Courses retrieved successfully", response));
    }

    // ---------- Course Assignments (Admin assigns Faculty to Course) ----------

    @PostMapping("/assign-faculty")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<CourseAssignmentResponse>> assignFaculty(
            @Valid @RequestBody CourseAssignmentRequest request) {
        CourseAssignmentResponse response = courseService.assignFacultyToCourse(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Faculty assigned to course successfully", response));
    }

    @DeleteMapping("/assignments/{assignmentId}")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<Object>> removeAssignment(@PathVariable Long assignmentId) {
        courseService.removeCourseAssignment(assignmentId);
        return ResponseEntity.ok(ApiResponse.success("Course assignment removed successfully"));
    }

    @GetMapping("/assignments/faculty/{facultyId}")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<List<CourseAssignmentResponse>>> getAssignmentsByFaculty(
            @PathVariable Long facultyId) {
        List<CourseAssignmentResponse> response = courseService.getAssignmentsByFaculty(facultyId);
        return ResponseEntity.ok(ApiResponse.success("Course assignments retrieved successfully", response));
    }

    // ---------- Enrollments (Admin enrolls Students into Course) ----------

    @PostMapping("/enroll-students")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<List<EnrollmentResponse>>> enrollStudents(
            @Valid @RequestBody EnrollmentRequest request) {
        List<EnrollmentResponse> response = courseService.enrollStudents(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Students enrolled successfully", response));
    }

    @DeleteMapping("/enrollments/{enrollmentId}")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<Object>> removeEnrollment(@PathVariable Long enrollmentId) {
        courseService.removeEnrollment(enrollmentId);
        return ResponseEntity.ok(ApiResponse.success("Enrollment removed successfully"));
    }

    @GetMapping("/{courseId}/enrollments")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'ROLE_FACULTY')")
    public ResponseEntity<ApiResponse<List<EnrollmentResponse>>> getEnrollmentsByCourse(
            @PathVariable Long courseId) {
        List<EnrollmentResponse> response = courseService.getEnrollmentsByCourse(courseId);
        return ResponseEntity.ok(ApiResponse.success("Enrollments retrieved successfully", response));
    }
}
