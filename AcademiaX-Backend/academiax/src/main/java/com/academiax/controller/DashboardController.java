package com.academiax.controller;

import com.academiax.dto.response.AdminDashboardResponse;
import com.academiax.dto.response.FacultyDashboardResponse;
import com.academiax.dto.response.StudentDashboardResponse;
import com.academiax.service.DashboardService;
import com.academiax.service.FacultyService;
import com.academiax.service.StudentService;
import com.academiax.util.ApiResponse;
import com.academiax.util.SecurityUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;
    private final FacultyService facultyService;
    private final StudentService studentService;
    private final SecurityUtil securityUtil;

    @GetMapping("/admin")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<AdminDashboardResponse>> getAdminDashboard() {
        AdminDashboardResponse response = dashboardService.getAdminDashboard();
        return ResponseEntity.ok(ApiResponse.success("Admin dashboard retrieved successfully", response));
    }

    @GetMapping("/faculty")
    @PreAuthorize("hasAuthority('ROLE_FACULTY')")
    public ResponseEntity<ApiResponse<FacultyDashboardResponse>> getFacultyDashboard() {
        Long facultyId = facultyService.getFacultyByUserId(securityUtil.getCurrentUserId()).getId();
        FacultyDashboardResponse response = dashboardService.getFacultyDashboard(facultyId);
        return ResponseEntity.ok(ApiResponse.success("Faculty dashboard retrieved successfully", response));
    }

    @GetMapping("/student")
    @PreAuthorize("hasAuthority('ROLE_STUDENT')")
    public ResponseEntity<ApiResponse<StudentDashboardResponse>> getStudentDashboard() {
        Long studentId = studentService.getStudentByUserId(securityUtil.getCurrentUserId()).getId();
        StudentDashboardResponse response = dashboardService.getStudentDashboard(studentId);
        return ResponseEntity.ok(ApiResponse.success("Student dashboard retrieved successfully", response));
    }
}
