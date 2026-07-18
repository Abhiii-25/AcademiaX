package com.academiax.controller;

import com.academiax.dto.request.StudyMaterialRequest;
import com.academiax.dto.response.StudyMaterialResponse;
import com.academiax.service.FacultyService;
import com.academiax.service.StudyMaterialService;
import com.academiax.util.ApiResponse;
import com.academiax.util.SecurityUtil;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/study-materials")
@RequiredArgsConstructor
public class StudyMaterialController {

    private final StudyMaterialService studyMaterialService;
    private final FacultyService facultyService;
    private final SecurityUtil securityUtil;

    /**
     * Multipart upload. For VIDEO_LINK materials, 'file' can be omitted and
     * the video URL is supplied inside the JSON 'request' part instead.
     */
    @PostMapping(value = "/upload", consumes = "multipart/form-data")
    @PreAuthorize("hasAuthority('ROLE_FACULTY')")
    public ResponseEntity<ApiResponse<StudyMaterialResponse>> upload(
            @RequestPart("request") @Valid StudyMaterialRequest request,
            @RequestPart(value = "file", required = false) MultipartFile file) {
        Long facultyId = facultyService.getFacultyByUserId(securityUtil.getCurrentUserId()).getId();
        StudyMaterialResponse response = studyMaterialService.uploadMaterial(request, file, facultyId);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Study material uploaded successfully", response));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('ROLE_FACULTY')")
    public ResponseEntity<ApiResponse<Object>> delete(@PathVariable Long id) {
        studyMaterialService.deleteMaterial(id);
        return ResponseEntity.ok(ApiResponse.success("Study material deleted successfully"));
    }

    @GetMapping("/course/{courseId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<List<StudyMaterialResponse>>> getByCourse(@PathVariable Long courseId) {
        List<StudyMaterialResponse> response = studyMaterialService.getMaterialsByCourse(courseId);
        return ResponseEntity.ok(ApiResponse.success("Study materials retrieved successfully", response));
    }

    @GetMapping("/me")
    @PreAuthorize("hasAuthority('ROLE_FACULTY')")
    public ResponseEntity<ApiResponse<List<StudyMaterialResponse>>> getMine() {
        Long facultyId = facultyService.getFacultyByUserId(securityUtil.getCurrentUserId()).getId();
        List<StudyMaterialResponse> response = studyMaterialService.getMaterialsByFaculty(facultyId);
        return ResponseEntity.ok(ApiResponse.success("Study materials retrieved successfully", response));
    }
}
