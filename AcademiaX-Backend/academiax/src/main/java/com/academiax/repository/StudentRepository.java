package com.academiax.repository;

import com.academiax.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface StudentRepository extends JpaRepository<Student, Long> {

    Optional<Student> findByUserId(Long userId);

    Optional<Student> findByRollNumber(String rollNumber);

    List<Student> findByDepartmentId(Long departmentId);

    List<Student> findByDepartmentIdAndYear(Long departmentId, Integer year);

    List<Student> findByDepartmentIdAndSemester(Long departmentId, Integer semester);

    List<Student> findByYearAndSemester(Integer year, Integer semester);

    /** Finds the highest existing roll number for a department to compute the next sequence. */
    @Query("SELECT s.rollNumber FROM Student s WHERE s.department.id = :departmentId ORDER BY s.rollNumber DESC")
    List<String> findRollNumbersByDepartmentOrderDesc(@Param("departmentId") Long departmentId);

    long countByDepartmentId(Long departmentId);
}
