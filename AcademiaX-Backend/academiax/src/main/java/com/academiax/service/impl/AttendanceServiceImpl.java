package com.academiax.service.impl;

import com.academiax.constant.AttendanceStatus;
import com.academiax.dto.request.MarkAttendanceRequest;
import com.academiax.dto.response.AttendancePercentageResponse;
import com.academiax.dto.response.AttendanceResponse;
import com.academiax.entity.*;
import com.academiax.exception.DuplicateResourceException;
import com.academiax.exception.ResourceNotFoundException;
import com.academiax.exception.UnauthorizedAccessException;
import com.academiax.repository.*;
import com.academiax.service.AttendanceService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class AttendanceServiceImpl implements AttendanceService {

    private final AttendanceRepository attendanceRepository;
    private final StudentRepository studentRepository;
    private final CourseRepository courseRepository;
    private final FacultyRepository facultyRepository;
    private final CourseAssignmentRepository courseAssignmentRepository;
    private final EnrollmentRepository enrollmentRepository;

    @Override
    public List<AttendanceResponse> markAttendance(MarkAttendanceRequest request, Long facultyId) {
        Faculty faculty = facultyRepository.findById(facultyId)
                .orElseThrow(() -> new ResourceNotFoundException("Faculty", "id", facultyId));
        Course course = courseRepository.findById(request.getCourseId())
                .orElseThrow(() -> new ResourceNotFoundException("Course", "id", request.getCourseId()));

        // Enforce: faculty must only mark attendance for courses they are assigned to
        boolean isAssigned = courseAssignmentRepository.existsByFacultyIdAndCourseId(faculty.getId(), course.getId());
        if (!isAssigned) {
            throw new UnauthorizedAccessException("You are not assigned to this course and cannot mark attendance for it");
        }

        return request.getRecords().stream().map(entry -> {
            Student student = studentRepository.findById(entry.getStudentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Student", "id", entry.getStudentId()));

            // Prevent duplicate attendance entries for same student/course/date
            attendanceRepository.findByStudentIdAndCourseIdAndAttendanceDate(
                    student.getId(), course.getId(), request.getAttendanceDate()
            ).ifPresent(existing -> {
                throw new DuplicateResourceException(
                        "Attendance already marked for student '" + student.getRollNumber() +
                                "' on " + request.getAttendanceDate());
            });

            Attendance attendance = Attendance.builder()
                    .student(student)
                    .course(course)
                    .markedBy(faculty)
                    .attendanceDate(request.getAttendanceDate())
                    .status(entry.getStatus())
                    .build();

            return toResponse(attendanceRepository.save(attendance));
        }).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<AttendanceResponse> getAttendanceForStudent(Long studentId) {
        return attendanceRepository.findByStudentId(studentId).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<AttendancePercentageResponse> getAttendancePercentageForStudent(Long studentId) {
        List<Enrollment> enrollments = enrollmentRepository.findByStudentId(studentId);

        return enrollments.stream().map(enrollment -> {
            Course course = enrollment.getCourse();
            long total = attendanceRepository.countByStudentIdAndCourseId(studentId, course.getId());
            long present = attendanceRepository.countByStudentIdAndCourseIdAndStatus(
                    studentId, course.getId(), AttendanceStatus.PRESENT);
            long absent = total - present;
            double percentage = total == 0 ? 0.0 : Math.round((present * 10000.0) / total) / 100.0;

            return AttendancePercentageResponse.builder()
                    .courseId(course.getId())
                    .courseName(course.getCourseName())
                    .totalClasses(total)
                    .presentCount(present)
                    .absentCount(absent)
                    .percentage(percentage)
                    .build();
        }).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public double getOverallAttendancePercentage(Long studentId) {
        List<AttendancePercentageResponse> perCourse = getAttendancePercentageForStudent(studentId);
        long totalClasses = perCourse.stream().mapToLong(AttendancePercentageResponse::getTotalClasses).sum();
        long totalPresent = perCourse.stream().mapToLong(AttendancePercentageResponse::getPresentCount).sum();
        if (totalClasses == 0) return 0.0;
        return Math.round((totalPresent * 10000.0) / totalClasses) / 100.0;
    }

    @Override
    @Transactional(readOnly = true)
    public List<AttendanceResponse> getAttendanceReportForCourse(Long courseId, LocalDate date) {
        if (date != null) {
            return attendanceRepository.findByCourseIdAndAttendanceDate(courseId, date).stream()
                    .map(this::toResponse)
                    .collect(Collectors.toList());
        }
        // No date filter - return all attendance records for the course via enrollments
        return enrollmentRepository.findByCourseId(courseId).stream()
                .flatMap(e -> attendanceRepository.findByStudentIdAndCourseId(e.getStudent().getId(), courseId).stream())
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    private AttendanceResponse toResponse(Attendance attendance) {
        return AttendanceResponse.builder()
                .id(attendance.getId())
                .studentId(attendance.getStudent().getId())
                .studentName(attendance.getStudent().getUser().getName())
                .rollNumber(attendance.getStudent().getRollNumber())
                .courseId(attendance.getCourse().getId())
                .courseName(attendance.getCourse().getCourseName())
                .attendanceDate(attendance.getAttendanceDate())
                .status(attendance.getStatus().name())
                .build();
    }
}
