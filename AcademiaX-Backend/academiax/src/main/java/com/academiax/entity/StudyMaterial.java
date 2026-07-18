package com.academiax.entity;

import com.academiax.constant.MaterialType;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "study_materials")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StudyMaterial extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 200)
    private String title;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "course_id", nullable = false)
    private Course course;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "uploaded_by_faculty_id", nullable = false)
    private Faculty uploadedBy;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private MaterialType materialType;

    /** File path on disk for PDF/PPT/NOTES, or the external URL for VIDEO_LINK */
    @Column(name = "file_path_or_url", nullable = false, length = 500)
    private String filePathOrUrl;
}
