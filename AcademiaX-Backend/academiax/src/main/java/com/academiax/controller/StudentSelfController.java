package com.academiax.controller;

import com.academiax.dto.response.CourseResponse;
import com.academiax.dto.response.StudentProgressResponse;
import com.academiax.dto.response.StudentResponse;
import com.academiax.service.CourseService;
import com.academiax.service.DashboardService;
import com.academiax.service.StudentService;
import com.academiax.util.ApiResponse;
import com.academiax.util.SecurityUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * Student self-service endpoints: view own profile, enrolled courses,
 * and consolidated learning progress.
 */
@RestController
@RequestMapping("/api/students/me")
@RequiredArgsConstructor
public class StudentSelfController {

    private final StudentService studentService;
    private final CourseService courseService;
    private final DashboardService dashboardService;
    private final SecurityUtil securityUtil;

    @GetMapping
    @PreAuthorize("hasAuthority('ROLE_STUDENT')")
    public ResponseEntity<ApiResponse<StudentResponse>> getMyProfile() {
        StudentResponse response = studentService.getStudentByUserId(securityUtil.getCurrentUserId());
        return ResponseEntity.ok(ApiResponse.success("Profile retrieved successfully", response));
    }

    @GetMapping("/courses")
    @PreAuthorize("hasAuthority('ROLE_STUDENT')")
    public ResponseEntity<ApiResponse<List<CourseResponse>>> getMyCourses() {
        Long studentId = studentService.getStudentByUserId(securityUtil.getCurrentUserId()).getId();
        List<CourseResponse> response = courseService.getCoursesForStudent(studentId);
        return ResponseEntity.ok(ApiResponse.success("Enrolled courses retrieved successfully", response));
    }

    @GetMapping("/progress")
    @PreAuthorize("hasAuthority('ROLE_STUDENT')")
    public ResponseEntity<ApiResponse<StudentProgressResponse>> getMyProgress() {
        Long studentId = studentService.getStudentByUserId(securityUtil.getCurrentUserId()).getId();
        StudentProgressResponse response = dashboardService.getStudentProgress(studentId);
        return ResponseEntity.ok(ApiResponse.success("Learning progress retrieved successfully", response));
    }
}
