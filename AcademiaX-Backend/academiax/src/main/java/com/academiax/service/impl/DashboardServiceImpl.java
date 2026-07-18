package com.academiax.service.impl;

import com.academiax.constant.AttendanceStatus;
import com.academiax.dto.response.*;
import com.academiax.entity.CourseAssignment;
import com.academiax.entity.Enrollment;
import com.academiax.entity.QuizResult;
import com.academiax.repository.*;
import com.academiax.service.AnnouncementService;
import com.academiax.service.AttendanceService;
import com.academiax.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DashboardServiceImpl implements DashboardService {

    private final StudentRepository studentRepository;
    private final FacultyRepository facultyRepository;
    private final DepartmentRepository departmentRepository;
    private final CourseRepository courseRepository;
    private final AttendanceRepository attendanceRepository;
    private final StudyMaterialRepository studyMaterialRepository;
    private final QuizRepository quizRepository;
    private final QuizResultRepository quizResultRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final CourseAssignmentRepository courseAssignmentRepository;
    private final AnnouncementService announcementService;
    private final AttendanceService attendanceService;

    @Override
    public AdminDashboardResponse getAdminDashboard() {
        long totalStudents = studentRepository.count();
        long totalFaculty = facultyRepository.count();
        long totalDepartments = departmentRepository.count();
        long totalCourses = courseRepository.count();

        LocalDate today = LocalDate.now();
        long presentToday = attendanceRepository.countByAttendanceDateAndStatus(today, AttendanceStatus.PRESENT);
        long absentToday = attendanceRepository.countByAttendanceDateAndStatus(today, AttendanceStatus.ABSENT);
        long totalToday = presentToday + absentToday;
        double todayPercentage = totalToday == 0 ? 0.0 : Math.round((presentToday * 10000.0) / totalToday) / 100.0;

        List<AnnouncementResponse> recent = announcementService.getRecentAnnouncements(5);

        return AdminDashboardResponse.builder()
                .totalStudents(totalStudents)
                .totalFaculty(totalFaculty)
                .totalDepartments(totalDepartments)
                .totalCourses(totalCourses)
                .presentTodayCount(presentToday)
                .absentTodayCount(absentToday)
                .todayAttendancePercentage(todayPercentage)
                .recentAnnouncements(recent)
                .build();
    }

    @Override
    public FacultyDashboardResponse getFacultyDashboard(Long facultyId) {
        List<CourseAssignment> assignments = courseAssignmentRepository.findByFacultyId(facultyId);

        List<CourseResponse> assignedCourses = assignments.stream().map(a -> {
            long enrolledCount = enrollmentRepository.countByCourseId(a.getCourse().getId());
            return CourseResponse.builder()
                    .id(a.getCourse().getId())
                    .courseName(a.getCourse().getCourseName())
                    .courseCode(a.getCourse().getCourseCode())
                    .description(a.getCourse().getDescription())
                    .credits(a.getCourse().getCredits())
                    .departmentName(a.getCourse().getDepartment().getName())
                    .departmentId(a.getCourse().getDepartment().getId())
                    .semester(a.getCourse().getSemester())
                    .enrolledStudentCount(enrolledCount)
                    .build();
        }).collect(Collectors.toList());

        LocalDate today = LocalDate.now();
        long todaysClassesMarked = assignments.stream()
                .mapToLong(a -> attendanceRepository.findByCourseIdAndAttendanceDate(a.getCourse().getId(), today).size())
                .sum();

        long uploadedMaterials = studyMaterialRepository.countByUploadedById(facultyId);
        long pendingQuizzes = quizRepository.findByCreatedById(facultyId).size();

        long totalStudentCount = assignments.stream()
                .flatMap(a -> enrollmentRepository.findByCourseId(a.getCourse().getId()).stream())
                .map(Enrollment::getStudent)
                .distinct()
                .count();

        return FacultyDashboardResponse.builder()
                .assignedCourses(assignedCourses)
                .todaysClassesMarked(todaysClassesMarked)
                .uploadedMaterialsCount(uploadedMaterials)
                .pendingQuizzesCount(pendingQuizzes)
                .totalStudentCount(totalStudentCount)
                .build();
    }

    @Override
    public StudentDashboardResponse getStudentDashboard(Long studentId) {
        double overallAttendance = attendanceService.getOverallAttendancePercentage(studentId);

        List<Enrollment> enrollments = enrollmentRepository.findByStudentId(studentId);
        long enrolledCoursesCount = enrollments.size();

        long materialsCount = enrollments.stream()
                .mapToLong(e -> studyMaterialRepository.findByCourseId(e.getCourse().getId()).size())
                .sum();

        long totalQuizzesAvailable = enrollments.stream()
                .mapToLong(e -> quizRepository.findByCourseId(e.getCourse().getId()).size())
                .sum();
        long attemptedQuizzes = quizResultRepository.countByStudentId(studentId);
        long upcomingQuizzes = Math.max(0, totalQuizzesAvailable - attemptedQuizzes);

        List<QuizResult> results = quizResultRepository.findByStudentId(studentId);
        double avgScore = results.isEmpty() ? 0.0 : results.stream()
                .mapToDouble(r -> r.getTotalMarks() == 0 ? 0.0 : (r.getMarksObtained() * 100.0) / r.getTotalMarks())
                .average().orElse(0.0);
        avgScore = Math.round(avgScore * 100.0) / 100.0;

        List<AnnouncementResponse> recent = announcementService.getRecentAnnouncements(5);

        return StudentDashboardResponse.builder()
                .overallAttendancePercentage(overallAttendance)
                .enrolledCoursesCount(enrolledCoursesCount)
                .studyMaterialsCount(materialsCount)
                .upcomingQuizzesCount(upcomingQuizzes)
                .averageQuizScorePercentage(avgScore)
                .recentAnnouncements(recent)
                .build();
    }

    @Override
    public StudentProgressResponse getStudentProgress(Long studentId) {
        var student = studentRepository.findById(studentId)
                .orElseThrow(() -> new com.academiax.exception.ResourceNotFoundException("Student", "id", studentId));

        double overallAttendance = attendanceService.getOverallAttendancePercentage(studentId);
        List<AttendancePercentageResponse> courseWiseAttendance =
                attendanceService.getAttendancePercentageForStudent(studentId);

        List<Enrollment> enrollments = enrollmentRepository.findByStudentId(studentId);
        long coursesEnrolled = enrollments.size();

        List<QuizResult> results = quizResultRepository.findByStudentId(studentId);
        long completedQuizzes = results.size();
        double avgScore = results.isEmpty() ? 0.0 : results.stream()
                .mapToDouble(r -> r.getTotalMarks() == 0 ? 0.0 : (r.getMarksObtained() * 100.0) / r.getTotalMarks())
                .average().orElse(0.0);
        avgScore = Math.round(avgScore * 100.0) / 100.0;

        long materialsAvailable = enrollments.stream()
                .mapToLong(e -> studyMaterialRepository.findByCourseId(e.getCourse().getId()).size())
                .sum();

        List<QuizResultResponse> quizHistory = results.stream().map(r -> {
            double percentage = r.getTotalMarks() == 0 ? 0.0 :
                    Math.round((r.getMarksObtained() * 10000.0) / r.getTotalMarks()) / 100.0;
            return QuizResultResponse.builder()
                    .id(r.getId())
                    .quizId(r.getQuiz().getId())
                    .quizTitle(r.getQuiz().getTitle())
                    .studentId(studentId)
                    .studentName(student.getUser().getName())
                    .marksObtained(r.getMarksObtained())
                    .totalMarks(r.getTotalMarks())
                    .percentage(percentage)
                    .attemptedAt(r.getAttemptedAt())
                    .build();
        }).collect(Collectors.toList());

        return StudentProgressResponse.builder()
                .studentId(studentId)
                .studentName(student.getUser().getName())
                .rollNumber(student.getRollNumber())
                .overallAttendancePercentage(overallAttendance)
                .coursesEnrolled(coursesEnrolled)
                .completedQuizzes(completedQuizzes)
                .averageQuizScorePercentage(avgScore)
                .studyMaterialsAvailable(materialsAvailable)
                .courseWiseAttendance(courseWiseAttendance)
                .quizHistory(quizHistory)
                .build();
    }
}
