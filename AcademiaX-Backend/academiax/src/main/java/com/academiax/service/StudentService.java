package com.academiax.service;

import com.academiax.dto.request.StudentCreateRequest;
import com.academiax.dto.request.StudentUpdateRequest;
import com.academiax.dto.response.StudentResponse;

import java.util.List;

public interface StudentService {
    StudentResponse createStudent(StudentCreateRequest request);
    StudentResponse updateStudent(Long id, StudentUpdateRequest request);
    void deleteStudent(Long id);
    StudentResponse getStudentById(Long id);
    StudentResponse getStudentByUserId(Long userId);
    List<StudentResponse> getAllStudents();
    List<StudentResponse> filterStudents(Long departmentId, Integer year, Integer semester);
}
