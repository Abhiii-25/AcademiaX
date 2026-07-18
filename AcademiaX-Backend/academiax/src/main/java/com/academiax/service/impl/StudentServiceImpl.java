package com.academiax.service.impl;

import com.academiax.constant.RoleType;
import com.academiax.constant.UserStatus;
import com.academiax.dto.request.StudentCreateRequest;
import com.academiax.dto.request.StudentUpdateRequest;
import com.academiax.dto.response.StudentResponse;
import com.academiax.entity.Department;
import com.academiax.entity.Role;
import com.academiax.entity.Student;
import com.academiax.entity.User;
import com.academiax.exception.DuplicateResourceException;
import com.academiax.exception.ResourceNotFoundException;
import com.academiax.repository.DepartmentRepository;
import com.academiax.repository.RoleRepository;
import com.academiax.repository.StudentRepository;
import com.academiax.repository.UserRepository;
import com.academiax.service.StudentService;
import com.academiax.util.RollNumberGenerator;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class StudentServiceImpl implements StudentService {

    private final StudentRepository studentRepository;
    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final RollNumberGenerator rollNumberGenerator;

    @Override
    public StudentResponse createStudent(StudentCreateRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateResourceException("A user with email '" + request.getEmail() + "' already exists");
        }

        Department department = departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Department", "id", request.getDepartmentId()));

        Role studentRole = roleRepository.findByRoleName(RoleType.ROLE_STUDENT)
                .orElseThrow(() -> new ResourceNotFoundException("Role", "name", "ROLE_STUDENT"));

        // Create the underlying User account
        User user = User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .phone(request.getPhone())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(studentRole)
                .status(UserStatus.ACTIVE)
                .build();
        user = userRepository.save(user);

        // Auto-generate roll number - Admin never supplies this manually
        String rollNumber = rollNumberGenerator.generateNextRollNumber(department);

        Student student = Student.builder()
                .user(user)
                .rollNumber(rollNumber)
                .department(department)
                .year(request.getYear())
                .semester(request.getSemester())
                .build();

        Student saved = studentRepository.save(student);
        return toResponse(saved);
    }

    @Override
    public StudentResponse updateStudent(Long id, StudentUpdateRequest request) {
        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student", "id", id));

        User user = student.getUser();
        user.setName(request.getName());
        user.setPhone(request.getPhone());
        userRepository.save(user);

        student.setYear(request.getYear());
        student.setSemester(request.getSemester());

        Student updated = studentRepository.save(student);
        return toResponse(updated);
    }

    @Override
    public void deleteStudent(Long id) {
        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student", "id", id));
        Long userId = student.getUser().getId();
        studentRepository.delete(student);
        userRepository.deleteById(userId);
    }

    @Override
    @Transactional(readOnly = true)
    public StudentResponse getStudentById(Long id) {
        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student", "id", id));
        return toResponse(student);
    }

    @Override
    @Transactional(readOnly = true)
    public StudentResponse getStudentByUserId(Long userId) {
        Student student = studentRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Student", "userId", userId));
        return toResponse(student);
    }

    @Override
    @Transactional(readOnly = true)
    public List<StudentResponse> getAllStudents() {
        return studentRepository.findAll().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<StudentResponse> filterStudents(Long departmentId, Integer year, Integer semester) {
        List<Student> students;

        if (departmentId != null && year != null) {
            students = studentRepository.findByDepartmentIdAndYear(departmentId, year);
        } else if (departmentId != null && semester != null) {
            students = studentRepository.findByDepartmentIdAndSemester(departmentId, semester);
        } else if (departmentId != null) {
            students = studentRepository.findByDepartmentId(departmentId);
        } else if (year != null && semester != null) {
            students = studentRepository.findByYearAndSemester(year, semester);
        } else {
            students = studentRepository.findAll();
        }

        return students.stream().map(this::toResponse).collect(Collectors.toList());
    }

    private StudentResponse toResponse(Student student) {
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
    }
}
