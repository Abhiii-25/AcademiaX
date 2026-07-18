package com.academiax.service;

import com.academiax.dto.request.CourseAssignmentRequest;
import com.academiax.dto.request.CourseRequest;
import com.academiax.dto.request.EnrollmentRequest;
import com.academiax.dto.response.CourseAssignmentResponse;
import com.academiax.dto.response.CourseResponse;
import com.academiax.dto.response.EnrollmentResponse;

import java.util.List;

public interface CourseService {
    CourseResponse createCourse(CourseRequest request);
    CourseResponse updateCourse(Long id, CourseRequest request);
    void deleteCourse(Long id);
    CourseResponse getCourseById(Long id);
    List<CourseResponse> getAllCourses();
    List<CourseResponse> filterCourses(Long departmentId, Integer semester);

    CourseAssignmentResponse assignFacultyToCourse(CourseAssignmentRequest request);
    void removeCourseAssignment(Long assignmentId);
    List<CourseAssignmentResponse> getAssignmentsByFaculty(Long facultyId);
    List<CourseResponse> getCoursesAssignedToFaculty(Long facultyId);

    List<EnrollmentResponse> enrollStudents(EnrollmentRequest request);
    void removeEnrollment(Long enrollmentId);
    List<EnrollmentResponse> getEnrollmentsByCourse(Long courseId);
    List<CourseResponse> getCoursesForStudent(Long studentId);
}
