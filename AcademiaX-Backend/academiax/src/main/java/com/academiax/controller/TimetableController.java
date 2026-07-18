package com.academiax.controller;

import com.academiax.dto.request.TimetableRequest;
import com.academiax.dto.response.TimetableResponse;
import com.academiax.service.FacultyService;
import com.academiax.service.TimetableService;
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
@RequestMapping("/api/timetable")
@RequiredArgsConstructor
public class TimetableController {

    private final TimetableService timetableService;
    private final FacultyService facultyService;
    private final SecurityUtil securityUtil;

    @PostMapping
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<TimetableResponse>> create(@Valid @RequestBody TimetableRequest request) {
        TimetableResponse response = timetableService.createTimetableEntry(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Timetable entry created successfully", response));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<TimetableResponse>> update(@PathVariable Long id,
                                                                   @Valid @RequestBody TimetableRequest request) {
        TimetableResponse response = timetableService.updateTimetableEntry(id, request);
        return ResponseEntity.ok(ApiResponse.success("Timetable entry updated successfully", response));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<Object>> delete(@PathVariable Long id) {
        timetableService.deleteTimetableEntry(id);
        return ResponseEntity.ok(ApiResponse.success("Timetable entry deleted successfully"));
    }

    /**
     * Supports filtering by department, semester, and year:
     * GET /api/timetable?departmentId=1&year=2&semester=3
     */
    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<List<TimetableResponse>>> filter(
            @RequestParam(required = false) Long departmentId,
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) Integer semester) {
        List<TimetableResponse> response = timetableService.filterTimetable(departmentId, year, semester);
        return ResponseEntity.ok(ApiResponse.success("Timetable retrieved successfully", response));
    }

    @GetMapping("/me")
    @PreAuthorize("hasAuthority('ROLE_FACULTY')")
    public ResponseEntity<ApiResponse<List<TimetableResponse>>> getMyTimetable() {
        Long facultyId = facultyService.getFacultyByUserId(securityUtil.getCurrentUserId()).getId();
        List<TimetableResponse> response = timetableService.getTimetableForFaculty(facultyId);
        return ResponseEntity.ok(ApiResponse.success("Timetable retrieved successfully", response));
    }
}
