package com.academiax.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StudyMaterialResponse {
    private Long id;
    private String title;
    private Long courseId;
    private String courseName;
    private String uploadedByName;
    private String materialType;
    private String filePathOrUrl;
    private LocalDateTime uploadedAt;
}
