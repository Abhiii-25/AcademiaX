package com.academiax.service;

import com.academiax.dto.request.QuizAttemptRequest;
import com.academiax.dto.request.QuizCreateRequest;
import com.academiax.dto.response.QuizResponse;
import com.academiax.dto.response.QuizResultResponse;

import java.util.List;

public interface QuizService {
    QuizResponse createQuiz(QuizCreateRequest request, Long facultyId);
    void deleteQuiz(Long id);
    QuizResponse getQuizById(Long id, boolean includeCorrectAnswers);
    List<QuizResponse> getQuizzesByCourse(Long courseId);
    List<QuizResponse> getQuizzesByFaculty(Long facultyId);

    QuizResultResponse attemptQuiz(Long quizId, QuizAttemptRequest request, Long studentId);
    List<QuizResultResponse> getResultsForStudent(Long studentId);
    List<QuizResultResponse> getResultsForQuiz(Long quizId);
}
