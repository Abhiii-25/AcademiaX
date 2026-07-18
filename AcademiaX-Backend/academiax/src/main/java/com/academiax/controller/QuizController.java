package com.academiax.controller;

import com.academiax.dto.request.QuizAttemptRequest;
import com.academiax.dto.request.QuizCreateRequest;
import com.academiax.dto.response.QuizResponse;
import com.academiax.dto.response.QuizResultResponse;
import com.academiax.service.FacultyService;
import com.academiax.service.QuizService;
import com.academiax.service.StudentService;
import com.academiax.util.ApiResponse;
import com.academiax.util.SecurityUtil;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/quizzes")
@RequiredArgsConstructor
public class QuizController {

    private final QuizService quizService;
    private final FacultyService facultyService;
    private final StudentService studentService;
    private final SecurityUtil securityUtil;

    @PostMapping("/create")
    @PreAuthorize("hasAuthority('ROLE_FACULTY')")
    public ResponseEntity<ApiResponse<QuizResponse>> createQuiz(@Valid @RequestBody QuizCreateRequest request) {
        Long facultyId = facultyService.getFacultyByUserId(securityUtil.getCurrentUserId()).getId();
        QuizResponse response = quizService.createQuiz(request, facultyId);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Quiz created successfully", response));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('ROLE_FACULTY')")
    public ResponseEntity<ApiResponse<Object>> delete(@PathVariable Long id) {
        quizService.deleteQuiz(id);
        return ResponseEntity.ok(ApiResponse.success("Quiz deleted successfully"));
    }

    @GetMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<QuizResponse>> getById(@PathVariable Long id) {
        // Correct answers are hidden from students; only faculty/admin see them.
        boolean includeAnswers = securityUtil.isFaculty() || securityUtil.isAdmin();
        QuizResponse response = quizService.getQuizById(id, includeAnswers);
        return ResponseEntity.ok(ApiResponse.success("Quiz retrieved successfully", response));
    }

    @GetMapping("/course/{courseId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<List<QuizResponse>>> getByCourse(@PathVariable Long courseId) {
        List<QuizResponse> response = quizService.getQuizzesByCourse(courseId);
        return ResponseEntity.ok(ApiResponse.success("Quizzes retrieved successfully", response));
    }

    @GetMapping("/me/created")
    @PreAuthorize("hasAuthority('ROLE_FACULTY')")
    public ResponseEntity<ApiResponse<List<QuizResponse>>> getMyCreatedQuizzes() {
        Long facultyId = facultyService.getFacultyByUserId(securityUtil.getCurrentUserId()).getId();
        List<QuizResponse> response = quizService.getQuizzesByFaculty(facultyId);
        return ResponseEntity.ok(ApiResponse.success("Quizzes retrieved successfully", response));
    }

    // ---------- Quiz Attempt (Student) ----------

    @PostMapping("/attempt/{quizId}")
    @PreAuthorize("hasAuthority('ROLE_STUDENT')")
    public ResponseEntity<ApiResponse<QuizResultResponse>> attemptQuiz(
            @PathVariable Long quizId, @Valid @RequestBody QuizAttemptRequest request) {
        Long studentId = studentService.getStudentByUserId(securityUtil.getCurrentUserId()).getId();
        QuizResultResponse response = quizService.attemptQuiz(quizId, request, studentId);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Quiz submitted and evaluated successfully", response));
    }

    @GetMapping("/me/results")
    @PreAuthorize("hasAuthority('ROLE_STUDENT')")
    public ResponseEntity<ApiResponse<List<QuizResultResponse>>> getMyResults() {
        Long studentId = studentService.getStudentByUserId(securityUtil.getCurrentUserId()).getId();
        List<QuizResultResponse> response = quizService.getResultsForStudent(studentId);
        return ResponseEntity.ok(ApiResponse.success("Quiz results retrieved successfully", response));
    }

    @GetMapping("/{quizId}/results")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'ROLE_FACULTY')")
    public ResponseEntity<ApiResponse<List<QuizResultResponse>>> getResultsForQuiz(@PathVariable Long quizId) {
        List<QuizResultResponse> response = quizService.getResultsForQuiz(quizId);
        return ResponseEntity.ok(ApiResponse.success("Quiz results retrieved successfully", response));
    }
}
