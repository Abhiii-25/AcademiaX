package com.academiax.service;

import com.academiax.dto.request.MarkAttendanceRequest;
import com.academiax.dto.response.AttendancePercentageResponse;
import com.academiax.dto.response.AttendanceResponse;

import java.util.List;

public interface AttendanceService {
    List<AttendanceResponse> markAttendance(MarkAttendanceRequest request, Long facultyId);
    List<AttendanceResponse> getAttendanceForStudent(Long studentId);
    List<AttendancePercentageResponse> getAttendancePercentageForStudent(Long studentId);
    double getOverallAttendancePercentage(Long studentId);
    List<AttendanceResponse> getAttendanceReportForCourse(Long courseId, java.time.LocalDate date);
}
