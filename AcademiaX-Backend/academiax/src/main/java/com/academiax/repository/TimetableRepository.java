package com.academiax.repository;

import com.academiax.entity.Timetable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TimetableRepository extends JpaRepository<Timetable, Long> {
    List<Timetable> findByDepartmentIdAndYearAndSemester(Long departmentId, Integer year, Integer semester);
    List<Timetable> findByFacultyId(Long facultyId);
    List<Timetable> findByDepartmentId(Long departmentId);
}
