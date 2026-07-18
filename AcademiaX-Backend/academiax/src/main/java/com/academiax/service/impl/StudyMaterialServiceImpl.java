package com.academiax.service.impl;

import com.academiax.constant.MaterialType;
import com.academiax.dto.request.StudyMaterialRequest;
import com.academiax.dto.response.StudyMaterialResponse;
import com.academiax.entity.Course;
import com.academiax.entity.Faculty;
import com.academiax.entity.StudyMaterial;
import com.academiax.exception.InvalidRequestException;
import com.academiax.exception.ResourceNotFoundException;
import com.academiax.exception.UnauthorizedAccessException;
import com.academiax.repository.CourseAssignmentRepository;
import com.academiax.repository.CourseRepository;
import com.academiax.repository.FacultyRepository;
import com.academiax.repository.StudyMaterialRepository;
import com.academiax.service.StudyMaterialService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class StudyMaterialServiceImpl implements StudyMaterialService {

    private final StudyMaterialRepository studyMaterialRepository;
    private final CourseRepository courseRepository;
    private final FacultyRepository facultyRepository;
    private final CourseAssignmentRepository courseAssignmentRepository;

    @Value("${academiax.upload.dir}")
    private String uploadDir;

    @Override
    public StudyMaterialResponse uploadMaterial(StudyMaterialRequest request, MultipartFile file, Long facultyId) {
        Faculty faculty = facultyRepository.findById(facultyId)
                .orElseThrow(() -> new ResourceNotFoundException("Faculty", "id", facultyId));
        Course course = courseRepository.findById(request.getCourseId())
                .orElseThrow(() -> new ResourceNotFoundException("Course", "id", request.getCourseId()));

        // Enforce: faculty must only upload materials for courses they are assigned to
        boolean isAssigned = courseAssignmentRepository.existsByFacultyIdAndCourseId(faculty.getId(), course.getId());
        if (!isAssigned) {
            throw new UnauthorizedAccessException("You are not assigned to this course and cannot upload materials for it");
        }

        String filePathOrUrl;

        if (request.getMaterialType() == MaterialType.VIDEO_LINK) {
            if (request.getVideoUrl() == null || request.getVideoUrl().isBlank()) {
                throw new InvalidRequestException("Video URL is required when material type is VIDEO_LINK");
            }
            filePathOrUrl = request.getVideoUrl();
        } else {
            if (file == null || file.isEmpty()) {
                throw new InvalidRequestException("A file is required for material type " + request.getMaterialType());
            }
            filePathOrUrl = storeFile(file);
        }

        StudyMaterial material = StudyMaterial.builder()
                .title(request.getTitle())
                .course(course)
                .uploadedBy(faculty)
                .materialType(request.getMaterialType())
                .filePathOrUrl(filePathOrUrl)
                .build();

        return toResponse(studyMaterialRepository.save(material));
    }

    private String storeFile(MultipartFile file) {
        try {
            Path uploadPath = Paths.get(uploadDir);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            String originalFilename = file.getOriginalFilename() != null ? file.getOriginalFilename() : "file";
            String extension = originalFilename.contains(".")
                    ? originalFilename.substring(originalFilename.lastIndexOf('.'))
                    : "";
            String storedFilename = UUID.randomUUID() + extension;

            Path targetPath = uploadPath.resolve(storedFilename);
            Files.copy(file.getInputStream(), targetPath);

            return targetPath.toString();
        } catch (IOException e) {
            throw new InvalidRequestException("Failed to store uploaded file: " + e.getMessage());
        }
    }

    @Override
    public void deleteMaterial(Long id) {
        StudyMaterial material = studyMaterialRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("StudyMaterial", "id", id));
        studyMaterialRepository.delete(material);
    }

    @Override
    @Transactional(readOnly = true)
    public List<StudyMaterialResponse> getMaterialsByCourse(Long courseId) {
        return studyMaterialRepository.findByCourseId(courseId).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<StudyMaterialResponse> getMaterialsByFaculty(Long facultyId) {
        return studyMaterialRepository.findByUploadedById(facultyId).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    private StudyMaterialResponse toResponse(StudyMaterial material) {
        return StudyMaterialResponse.builder()
                .id(material.getId())
                .title(material.getTitle())
                .courseId(material.getCourse().getId())
                .courseName(material.getCourse().getCourseName())
                .uploadedByName(material.getUploadedBy().getUser().getName())
                .materialType(material.getMaterialType().name())
                .filePathOrUrl(material.getFilePathOrUrl())
                .uploadedAt(material.getCreatedAt())
                .build();
    }
}
