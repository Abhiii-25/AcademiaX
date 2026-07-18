package com.academiax.dto.request;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class EnrollmentRequest {

    @NotNull(message = "Course ID is required")
    private Long courseId;

    @NotEmpty(message = "At least one student ID is required")
    private List<Long> studentIds;
}
