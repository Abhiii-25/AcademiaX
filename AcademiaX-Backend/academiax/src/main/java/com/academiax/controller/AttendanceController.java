package com.academiax.controller;

import com.academiax.dto.request.MarkAttendanceRequest;
import com.academiax.dto.response.AttendancePercentageResponse;
import com.academiax.dto.response.AttendanceResponse;
import com.academiax.service.AttendanceService;
import com.academiax.service.FacultyService;
import com.academiax.service.StudentService;
import com.academiax.util.ApiResponse;
import com.academiax.util.SecurityUtil;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/attendance")
@RequiredArgsConstructor
public class AttendanceController {

    private final AttendanceService attendanceService;
    private final FacultyService facultyService;
    private final StudentService studentService;
    private final SecurityUtil securityUtil;

    @PostMapping("/mark")
    @PreAuthorize("hasAuthority('ROLE_FACULTY')")
    public ResponseEntity<ApiResponse<List<AttendanceResponse>>> markAttendance(
            @Valid @RequestBody MarkAttendanceRequest request) {
        Long facultyId = facultyService.getFacultyByUserId(securityUtil.getCurrentUserId()).getId();
        List<AttendanceResponse> response = attendanceService.markAttendance(request, facultyId);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Attendance marked successfully", response));
    }

    @GetMapping("/student/{studentId}")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'ROLE_FACULTY')")
    public ResponseEntity<ApiResponse<List<AttendanceResponse>>> getAttendanceForStudent(
            @PathVariable Long studentId) {
        List<AttendanceResponse> response = attendanceService.getAttendanceForStudent(studentId);
        return ResponseEntity.ok(ApiResponse.success("Attendance retrieved successfully", response));
    }

    @GetMapping("/me")
    @PreAuthorize("hasAuthority('ROLE_STUDENT')")
    public ResponseEntity<ApiResponse<List<AttendanceResponse>>> getMyAttendance() {
        Long studentId = studentService.getStudentByUserId(securityUtil.getCurrentUserId()).getId();
        List<AttendanceResponse> response = attendanceService.getAttendanceForStudent(studentId);
        return ResponseEntity.ok(ApiResponse.success("Attendance retrieved successfully", response));
    }

    @GetMapping("/me/percentage")
    @PreAuthorize("hasAuthority('ROLE_STUDENT')")
    public ResponseEntity<ApiResponse<List<AttendancePercentageResponse>>> getMyAttendancePercentage() {
        Long studentId = studentService.getStudentByUserId(securityUtil.getCurrentUserId()).getId();
        List<AttendancePercentageResponse> response = attendanceService.getAttendancePercentageForStudent(studentId);
        return ResponseEntity.ok(ApiResponse.success("Attendance percentage retrieved successfully", response));
    }

    @GetMapping("/report/course/{courseId}")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'ROLE_FACULTY')")
    public ResponseEntity<ApiResponse<List<AttendanceResponse>>> getCourseReport(
            @PathVariable Long courseId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        List<AttendanceResponse> response = attendanceService.getAttendanceReportForCourse(courseId, date);
        return ResponseEntity.ok(ApiResponse.success("Attendance report retrieved successfully", response));
    }
}
