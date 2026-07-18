package com.academiax.service.impl;

import com.academiax.dto.request.CourseAssignmentRequest;
import com.academiax.dto.request.CourseRequest;
import com.academiax.dto.request.EnrollmentRequest;
import com.academiax.dto.response.CourseAssignmentResponse;
import com.academiax.dto.response.CourseResponse;
import com.academiax.dto.response.EnrollmentResponse;
import com.academiax.entity.*;
import com.academiax.exception.DuplicateResourceException;
import com.academiax.exception.ResourceNotFoundException;
import com.academiax.repository.*;
import com.academiax.service.CourseService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class CourseServiceImpl implements CourseService {

    private final CourseRepository courseRepository;
    private final DepartmentRepository departmentRepository;
    private final FacultyRepository facultyRepository;
    private final StudentRepository studentRepository;
    private final CourseAssignmentRepository courseAssignmentRepository;
    private final EnrollmentRepository enrollmentRepository;

    // ---------- Course CRUD ----------

    @Override
    public CourseResponse createCourse(CourseRequest request) {
        if (courseRepository.existsByCourseCode(request.getCourseCode())) {
            throw new DuplicateResourceException("Course with code '" + request.getCourseCode() + "' already exists");
        }
        Department department = departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Department", "id", request.getDepartmentId()));

        Course course = Course.builder()
                .courseName(request.getCourseName())
                .courseCode(request.getCourseCode())
                .description(request.getDescription())
                .credits(request.getCredits())
                .department(department)
                .semester(request.getSemester())
                .build();

        Course saved = courseRepository.save(course);
        return toResponse(saved);
    }

    @Override
    public CourseResponse updateCourse(Long id, CourseRequest request) {
        Course course = courseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Course", "id", id));

        Department department = departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Department", "id", request.getDepartmentId()));

        courseRepository.findByCourseCode(request.getCourseCode()).ifPresent(existing -> {
            if (!existing.getId().equals(id)) {
                throw new DuplicateResourceException("Course with code '" + request.getCourseCode() + "' already exists");
            }
        });

        course.setCourseName(request.getCourseName());
        course.setCourseCode(request.getCourseCode());
        course.setDescription(request.getDescription());
        course.setCredits(request.getCredits());
        course.setDepartment(department);
        course.setSemester(request.getSemester());

        Course updated = courseRepository.save(course);
        return toResponse(updated);
    }

    @Override
    public void deleteCourse(Long id) {
        Course course = courseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Course", "id", id));
        courseRepository.delete(course);
    }

    @Override
    @Transactional(readOnly = true)
    public CourseResponse getCourseById(Long id) {
        Course course = courseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Course", "id", id));
        return toResponse(course);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CourseResponse> getAllCourses() {
        return courseRepository.findAll().stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<CourseResponse> filterCourses(Long departmentId, Integer semester) {
        List<Course> courses;
        if (departmentId != null && semester != null) {
            courses = courseRepository.findByDepartmentIdAndSemester(departmentId, semester);
        } else if (departmentId != null) {
            courses = courseRepository.findByDepartmentId(departmentId);
        } else {
            courses = courseRepository.findAll();
        }
        return courses.stream().map(this::toResponse).collect(Collectors.toList());
    }

    // ---------- Course Assignment (Faculty <-> Course) ----------

    @Override
    public CourseAssignmentResponse assignFacultyToCourse(CourseAssignmentRequest request) {
        Faculty faculty = facultyRepository.findById(request.getFacultyId())
                .orElseThrow(() -> new ResourceNotFoundException("Faculty", "id", request.getFacultyId()));
        Course course = courseRepository.findById(request.getCourseId())
                .orElseThrow(() -> new ResourceNotFoundException("Course", "id", request.getCourseId()));

        if (courseAssignmentRepository.existsByFacultyIdAndCourseId(faculty.getId(), course.getId())) {
            throw new DuplicateResourceException("This faculty is already assigned to this course");
        }

        CourseAssignment assignment = CourseAssignment.builder()
                .faculty(faculty)
                .course(course)
                .build();

        CourseAssignment saved = courseAssignmentRepository.save(assignment);
        return toAssignmentResponse(saved);
    }

    @Override
    public void removeCourseAssignment(Long assignmentId) {
        CourseAssignment assignment = courseAssignmentRepository.findById(assignmentId)
                .orElseThrow(() -> new ResourceNotFoundException("CourseAssignment", "id", assignmentId));
        courseAssignmentRepository.delete(assignment);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CourseAssignmentResponse> getAssignmentsByFaculty(Long facultyId) {
        return courseAssignmentRepository.findByFacultyId(facultyId).stream()
                .map(this::toAssignmentResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<CourseResponse> getCoursesAssignedToFaculty(Long facultyId) {
        return courseAssignmentRepository.findByFacultyId(facultyId).stream()
                .map(CourseAssignment::getCourse)
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    // ---------- Enrollment (Student <-> Course) ----------

    @Override
    public List<EnrollmentResponse> enrollStudents(EnrollmentRequest request) {
        Course course = courseRepository.findById(request.getCourseId())
                .orElseThrow(() -> new ResourceNotFoundException("Course", "id", request.getCourseId()));

        return request.getStudentIds().stream().map(studentId -> {
            Student student = studentRepository.findById(studentId)
                    .orElseThrow(() -> new ResourceNotFoundException("Student", "id", studentId));

            if (enrollmentRepository.existsByStudentIdAndCourseId(studentId, course.getId())) {
                throw new DuplicateResourceException(
                        "Student '" + student.getRollNumber() + "' is already enrolled in this course");
            }

            Enrollment enrollment = Enrollment.builder()
                    .student(student)
                    .course(course)
                    .build();

            return toEnrollmentResponse(enrollmentRepository.save(enrollment));
        }).collect(Collectors.toList());
    }

    @Override
    public void removeEnrollment(Long enrollmentId) {
        Enrollment enrollment = enrollmentRepository.findById(enrollmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Enrollment", "id", enrollmentId));
        enrollmentRepository.delete(enrollment);
    }

    @Override
    @Transactional(readOnly = true)
    public List<EnrollmentResponse> getEnrollmentsByCourse(Long courseId) {
        return enrollmentRepository.findByCourseId(courseId).stream()
                .map(this::toEnrollmentResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<CourseResponse> getCoursesForStudent(Long studentId) {
        return enrollmentRepository.findByStudentId(studentId).stream()
                .map(Enrollment::getCourse)
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    // ---------- Mappers ----------

    private CourseResponse toResponse(Course course) {
        long enrolledCount = enrollmentRepository.countByCourseId(course.getId());
        return CourseResponse.builder()
                .id(course.getId())
                .courseName(course.getCourseName())
                .courseCode(course.getCourseCode())
                .description(course.getDescription())
                .credits(course.getCredits())
                .departmentName(course.getDepartment().getName())
                .departmentId(course.getDepartment().getId())
                .semester(course.getSemester())
                .enrolledStudentCount(enrolledCount)
                .build();
    }

    private CourseAssignmentResponse toAssignmentResponse(CourseAssignment assignment) {
        return CourseAssignmentResponse.builder()
                .id(assignment.getId())
                .facultyId(assignment.getFaculty().getId())
                .facultyName(assignment.getFaculty().getUser().getName())
                .courseId(assignment.getCourse().getId())
                .courseName(assignment.getCourse().getCourseName())
                .courseCode(assignment.getCourse().getCourseCode())
                .build();
    }

    private EnrollmentResponse toEnrollmentResponse(Enrollment enrollment) {
        return EnrollmentResponse.builder()
                .id(enrollment.getId())
                .studentId(enrollment.getStudent().getId())
                .studentName(enrollment.getStudent().getUser().getName())
                .rollNumber(enrollment.getStudent().getRollNumber())
                .courseId(enrollment.getCourse().getId())
                .courseName(enrollment.getCourse().getCourseName())
                .build();
    }
}
