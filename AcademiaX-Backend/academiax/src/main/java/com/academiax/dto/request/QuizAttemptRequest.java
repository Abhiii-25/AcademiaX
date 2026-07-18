package com.academiax.dto.request;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class QuizAttemptRequest {

    @NotEmpty(message = "Answers cannot be empty")
    private List<AnswerEntry> answers;

    @Getter
    @Setter
    public static class AnswerEntry {
        @NotNull(message = "Question ID is required")
        private Long questionId;

        @NotNull(message = "Selected option ID is required")
        private Long selectedOptionId;
    }
}
