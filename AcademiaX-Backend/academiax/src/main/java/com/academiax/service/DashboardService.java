package com.academiax.service;

import com.academiax.dto.response.AdminDashboardResponse;
import com.academiax.dto.response.FacultyDashboardResponse;
import com.academiax.dto.response.StudentDashboardResponse;
import com.academiax.dto.response.StudentProgressResponse;

public interface DashboardService {
    AdminDashboardResponse getAdminDashboard();
    FacultyDashboardResponse getFacultyDashboard(Long facultyId);
    StudentDashboardResponse getStudentDashboard(Long studentId);
    StudentProgressResponse getStudentProgress(Long studentId);
}
