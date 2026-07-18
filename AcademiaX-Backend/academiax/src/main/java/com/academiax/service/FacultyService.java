package com.academiax.service;

import com.academiax.dto.request.FacultyCreateRequest;
import com.academiax.dto.request.FacultyUpdateRequest;
import com.academiax.dto.response.FacultyResponse;
import com.academiax.dto.response.StudentResponse;

import java.util.List;

public interface FacultyService {
    FacultyResponse createFaculty(FacultyCreateRequest request);
    FacultyResponse updateFaculty(Long id, FacultyUpdateRequest request);
    void deleteFaculty(Long id);
    FacultyResponse getFacultyById(Long id);
    FacultyResponse getFacultyByUserId(Long userId);
    List<FacultyResponse> getAllFaculty();
    List<FacultyResponse> filterFacultyByDepartment(Long departmentId);
    List<StudentResponse> getAssignedStudents(Long facultyId);
}
