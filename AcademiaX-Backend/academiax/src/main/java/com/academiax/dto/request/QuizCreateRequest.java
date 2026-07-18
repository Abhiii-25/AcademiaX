package com.academiax.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class QuizCreateRequest {

    @NotBlank(message = "Quiz title is required")
    private String title;

    @NotNull(message = "Course ID is required")
    private Long courseId;

    @NotNull(message = "Duration in minutes is required")
    @Min(value = 1, message = "Duration must be at least 1 minute")
    private Integer durationMinutes;

    @NotEmpty(message = "Quiz must contain at least one question")
    @Valid
    private List<QuestionRequest> questions;

    @Getter
    @Setter
    public static class QuestionRequest {

        @NotBlank(message = "Question text is required")
        private String questionText;

        @NotNull(message = "Marks is required")
        @Min(value = 1, message = "Marks must be at least 1")
        private Integer marks;

        @NotEmpty(message = "Each question must have at least 2 options")
        @Size(min = 2, message = "Each question must have at least 2 options")
        @Valid
        private List<OptionRequest> options;
    }

    @Getter
    @Setter
    public static class OptionRequest {

        @NotBlank(message = "Option text is required")
        private String optionText;

        @NotNull(message = "isCorrect flag is required")
        private Boolean isCorrect;
    }
}
