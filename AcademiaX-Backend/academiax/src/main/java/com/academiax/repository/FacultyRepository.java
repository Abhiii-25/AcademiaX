package com.academiax.repository;

import com.academiax.entity.Faculty;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface FacultyRepository extends JpaRepository<Faculty, Long> {
    Optional<Faculty> findByUserId(Long userId);
    Optional<Faculty> findByEmployeeCode(String employeeCode);
    List<Faculty> findByDepartmentId(Long departmentId);
}
