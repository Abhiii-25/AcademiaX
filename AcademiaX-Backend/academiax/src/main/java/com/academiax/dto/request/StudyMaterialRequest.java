package com.academiax.dto.request;

import com.academiax.constant.MaterialType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class StudyMaterialRequest {

    @NotBlank(message = "Title is required")
    private String title;

    @NotNull(message = "Course ID is required")
    private Long courseId;

    @NotNull(message = "Material type is required")
    private MaterialType materialType;

    /** Required only when materialType == VIDEO_LINK. File uploads use multipart instead. */
    private String videoUrl;
}
