package com.academiax.service.impl;

import com.academiax.dto.request.DepartmentRequest;
import com.academiax.dto.response.DepartmentResponse;
import com.academiax.entity.Department;
import com.academiax.exception.DuplicateResourceException;
import com.academiax.exception.ResourceNotFoundException;
import com.academiax.repository.CourseRepository;
import com.academiax.repository.DepartmentRepository;
import com.academiax.repository.StudentRepository;
import com.academiax.service.DepartmentService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class DepartmentServiceImpl implements DepartmentService {

    private final DepartmentRepository departmentRepository;
    private final StudentRepository studentRepository;
    private final CourseRepository courseRepository;

    @Override
    public DepartmentResponse createDepartment(DepartmentRequest request) {
        if (departmentRepository.existsByCode(request.getCode().toUpperCase())) {
            throw new DuplicateResourceException("Department with code '" + request.getCode() + "' already exists");
        }

        Department department = Department.builder()
                .name(request.getName())
                .code(request.getCode().toUpperCase())
                .build();

        Department saved = departmentRepository.save(department);
        return toResponse(saved);
    }

    @Override
    public DepartmentResponse updateDepartment(Long id, DepartmentRequest request) {
        Department department = departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department", "id", id));

        // Prevent duplicate code on another department
        departmentRepository.findByCode(request.getCode().toUpperCase()).ifPresent(existing -> {
            if (!existing.getId().equals(id)) {
                throw new DuplicateResourceException("Department with code '" + request.getCode() + "' already exists");
            }
        });

        department.setName(request.getName());
        department.setCode(request.getCode().toUpperCase());

        Department updated = departmentRepository.save(department);
        return toResponse(updated);
    }

    @Override
    public void deleteDepartment(Long id) {
        Department department = departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department", "id", id));
        departmentRepository.delete(department);
    }

    @Override
    @Transactional(readOnly = true)
    public DepartmentResponse getDepartmentById(Long id) {
        Department department = departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department", "id", id));
        return toResponse(department);
    }

    @Override
    @Transactional(readOnly = true)
    public List<DepartmentResponse> getAllDepartments() {
        return departmentRepository.findAll().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    private DepartmentResponse toResponse(Department department) {
        long studentCount = studentRepository.countByDepartmentId(department.getId());
        long courseCount = courseRepository.findByDepartmentId(department.getId()).size();

        return DepartmentResponse.builder()
                .id(department.getId())
                .name(department.getName())
                .code(department.getCode())
                .totalStudents(studentCount)
                .totalCourses(courseCount)
                .build();
    }
}
