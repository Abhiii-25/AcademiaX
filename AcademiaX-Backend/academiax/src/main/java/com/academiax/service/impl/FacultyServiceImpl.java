package com.academiax.service.impl;

import com.academiax.constant.RoleType;
import com.academiax.constant.UserStatus;
import com.academiax.dto.request.FacultyCreateRequest;
import com.academiax.dto.request.FacultyUpdateRequest;
import com.academiax.dto.response.FacultyResponse;
import com.academiax.dto.response.StudentResponse;
import com.academiax.entity.*;
import com.academiax.exception.DuplicateResourceException;
import com.academiax.exception.ResourceNotFoundException;
import com.academiax.repository.*;
import com.academiax.service.FacultyService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class FacultyServiceImpl implements FacultyService {

    private final FacultyRepository facultyRepository;
    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final CourseAssignmentRepository courseAssignmentRepository;
    private final EnrollmentRepository enrollmentRepository;

    @Override
    public FacultyResponse createFaculty(FacultyCreateRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateResourceException("A user with email '" + request.getEmail() + "' already exists");
        }
        if (facultyRepository.findByEmployeeCode(request.getEmployeeCode()).isPresent()) {
            throw new DuplicateResourceException("Faculty with employee code '" + request.getEmployeeCode() + "' already exists");
        }

        Department department = departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Department", "id", request.getDepartmentId()));

        Role facultyRole = roleRepository.findByRoleName(RoleType.ROLE_FACULTY)
                .orElseThrow(() -> new ResourceNotFoundException("Role", "name", "ROLE_FACULTY"));

        User user = User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .phone(request.getPhone())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(facultyRole)
                .status(UserStatus.ACTIVE)
                .build();
        user = userRepository.save(user);

        Faculty faculty = Faculty.builder()
                .user(user)
                .employeeCode(request.getEmployeeCode())
                .department(department)
                .designation(request.getDesignation())
                .build();

        Faculty saved = facultyRepository.save(faculty);
        return toResponse(saved);
    }

    @Override
    public FacultyResponse updateFaculty(Long id, FacultyUpdateRequest request) {
        Faculty faculty = facultyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Faculty", "id", id));

        User user = faculty.getUser();
        user.setName(request.getName());
        user.setPhone(request.getPhone());
        userRepository.save(user);

        faculty.setDesignation(request.getDesignation());
        Faculty updated = facultyRepository.save(faculty);
        return toResponse(updated);
    }

    @Override
    public void deleteFaculty(Long id) {
        Faculty faculty = facultyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Faculty", "id", id));
        Long userId = faculty.getUser().getId();
        facultyRepository.delete(faculty);
        userRepository.deleteById(userId);
    }

    @Override
    @Transactional(readOnly = true)
    public FacultyResponse getFacultyById(Long id) {
        Faculty faculty = facultyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Faculty", "id", id));
        return toResponse(faculty);
    }

    @Override
    @Transactional(readOnly = true)
    public FacultyResponse getFacultyByUserId(Long userId) {
        Faculty faculty = facultyRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Faculty", "userId", userId));
        return toResponse(faculty);
    }

    @Override
    @Transactional(readOnly = true)
    public List<FacultyResponse> getAllFaculty() {
        return facultyRepository.findAll().stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<FacultyResponse> filterFacultyByDepartment(Long departmentId) {
        return facultyRepository.findByDepartmentId(departmentId).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<StudentResponse> getAssignedStudents(Long facultyId) {
        List<CourseAssignment> assignments = courseAssignmentRepository.findByFacultyId(facultyId);

        Set<Student> uniqueStudents = assignments.stream()
                .flatMap(ca -> enrollmentRepository.findByCourseId(ca.getCourse().getId()).stream())
                .map(Enrollment::getStudent)
                .collect(Collectors.toSet());

        return uniqueStudents.stream().map(student -> {
            User user = student.getUser();
            return StudentResponse.builder()
                    .id(student.getId())
                    .name(user.getName())
                    .email(user.getEmail())
                    .phone(user.getPhone())
                    .rollNumber(student.getRollNumber())
                    .departmentName(student.getDepartment().getName())
                    .departmentId(student.getDepartment().getId())
                    .year(student.getYear())
                    .semester(student.getSemester())
                    .status(user.getStatus().name())
                    .build();
        }).collect(Collectors.toList());
    }

    private FacultyResponse toResponse(Faculty faculty) {
        User user = faculty.getUser();
        return FacultyResponse.builder()
                .id(faculty.getId())
                .name(user.getName())
                .email(user.getEmail())
                .phone(user.getPhone())
                .employeeCode(faculty.getEmployeeCode())
                .departmentName(faculty.getDepartment().getName())
                .departmentId(faculty.getDepartment().getId())
                .designation(faculty.getDesignation())
                .status(user.getStatus().name())
                .build();
    }
}
