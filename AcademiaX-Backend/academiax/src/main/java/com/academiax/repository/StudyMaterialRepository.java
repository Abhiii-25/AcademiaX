package com.academiax.repository;

import com.academiax.entity.StudyMaterial;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface StudyMaterialRepository extends JpaRepository<StudyMaterial, Long> {
    List<StudyMaterial> findByCourseId(Long courseId);
    List<StudyMaterial> findByUploadedById(Long facultyId);
    long countByUploadedById(Long facultyId);
}
