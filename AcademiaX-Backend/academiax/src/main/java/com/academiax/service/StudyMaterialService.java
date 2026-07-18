package com.academiax.service;

import com.academiax.dto.request.StudyMaterialRequest;
import com.academiax.dto.response.StudyMaterialResponse;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface StudyMaterialService {
    StudyMaterialResponse uploadMaterial(StudyMaterialRequest request, MultipartFile file, Long facultyId);
    void deleteMaterial(Long id);
    List<StudyMaterialResponse> getMaterialsByCourse(Long courseId);
    List<StudyMaterialResponse> getMaterialsByFaculty(Long facultyId);
}
