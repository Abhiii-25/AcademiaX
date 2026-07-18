package com.academiax.controller;

import com.academiax.dto.request.FacultyCreateRequest;
import com.academiax.dto.request.FacultyUpdateRequest;
import com.academiax.dto.response.CourseResponse;
import com.academiax.dto.response.FacultyResponse;
import com.academiax.dto.response.StudentResponse;
import com.academiax.service.CourseService;
import com.academiax.service.FacultyService;
import com.academiax.service.StudentService;
import com.academiax.util.ApiResponse;
import com.academiax.util.SecurityUtil;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/faculty")
@RequiredArgsConstructor
public class FacultyController {

    private final FacultyService facultyService;
    private final CourseService courseService;
    private final SecurityUtil securityUtil;

    @PostMapping
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<FacultyResponse>> create(@Valid @RequestBody FacultyCreateRequest request) {
        FacultyResponse response = facultyService.createFaculty(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Faculty created successfully", response));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<FacultyResponse>> update(@PathVariable Long id,
                                                                 @Valid @RequestBody FacultyUpdateRequest request) {
        FacultyResponse response = facultyService.updateFaculty(id, request);
        return ResponseEntity.ok(ApiResponse.success("Faculty updated successfully", response));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<Object>> delete(@PathVariable Long id) {
        facultyService.deleteFaculty(id);
        return ResponseEntity.ok(ApiResponse.success("Faculty deleted successfully"));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<FacultyResponse>> getById(@PathVariable Long id) {
        FacultyResponse response = facultyService.getFacultyById(id);
        return ResponseEntity.ok(ApiResponse.success("Faculty retrieved successfully", response));
    }

    @GetMapping
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<List<FacultyResponse>>> filter(
            @RequestParam(required = false) Long departmentId) {
        List<FacultyResponse> response = departmentId != null
                ? facultyService.filterFacultyByDepartment(departmentId)
                : facultyService.getAllFaculty();
        return ResponseEntity.ok(ApiResponse.success("Faculty retrieved successfully", response));
    }

    // ---------- Faculty self-service endpoints ----------

    @GetMapping("/me/courses")
    @PreAuthorize("hasAuthority('ROLE_FACULTY')")
    public ResponseEntity<ApiResponse<List<CourseResponse>>> getMyCourses() {
        FacultyResponse me = facultyService.getFacultyByUserId(securityUtil.getCurrentUserId());
        List<CourseResponse> response = courseService.getCoursesAssignedToFaculty(me.getId());
        return ResponseEntity.ok(ApiResponse.success("Assigned courses retrieved successfully", response));
    }

    @GetMapping("/me/students")
    @PreAuthorize("hasAuthority('ROLE_FACULTY')")
    public ResponseEntity<ApiResponse<List<StudentResponse>>> getMyStudents() {
        FacultyResponse me = facultyService.getFacultyByUserId(securityUtil.getCurrentUserId());
        List<StudentResponse> response = facultyService.getAssignedStudents(me.getId());
        return ResponseEntity.ok(ApiResponse.success("Assigned students retrieved successfully", response));
    }
}
