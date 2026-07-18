package com.academiax.repository;

import com.academiax.entity.CourseAssignment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CourseAssignmentRepository extends JpaRepository<CourseAssignment, Long> {
    List<CourseAssignment> findByFacultyId(Long facultyId);
    List<CourseAssignment> findByCourseId(Long courseId);
    Optional<CourseAssignment> findByFacultyIdAndCourseId(Long facultyId, Long courseId);
    boolean existsByFacultyIdAndCourseId(Long facultyId, Long courseId);
}
