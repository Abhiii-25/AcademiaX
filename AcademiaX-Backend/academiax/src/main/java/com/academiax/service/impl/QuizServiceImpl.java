package com.academiax.service.impl;

import com.academiax.dto.request.QuizAttemptRequest;
import com.academiax.dto.request.QuizCreateRequest;
import com.academiax.dto.response.QuizResponse;
import com.academiax.dto.response.QuizResultResponse;
import com.academiax.entity.*;
import com.academiax.exception.DuplicateResourceException;
import com.academiax.exception.InvalidRequestException;
import com.academiax.exception.ResourceNotFoundException;
import com.academiax.exception.UnauthorizedAccessException;
import com.academiax.repository.*;
import com.academiax.service.QuizService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class QuizServiceImpl implements QuizService {

    private final QuizRepository quizRepository;
    private final QuizQuestionRepository quizQuestionRepository;
    private final QuizOptionRepository quizOptionRepository;
    private final QuizResultRepository quizResultRepository;
    private final CourseRepository courseRepository;
    private final FacultyRepository facultyRepository;
    private final StudentRepository studentRepository;
    private final CourseAssignmentRepository courseAssignmentRepository;
    private final EnrollmentRepository enrollmentRepository;

    // ---------- Quiz Creation ----------

    @Override
    public QuizResponse createQuiz(QuizCreateRequest request, Long facultyId) {
        Faculty faculty = facultyRepository.findById(facultyId)
                .orElseThrow(() -> new ResourceNotFoundException("Faculty", "id", facultyId));
        Course course = courseRepository.findById(request.getCourseId())
                .orElseThrow(() -> new ResourceNotFoundException("Course", "id", request.getCourseId()));

        boolean isAssigned = courseAssignmentRepository.existsByFacultyIdAndCourseId(faculty.getId(), course.getId());
        if (!isAssigned) {
            throw new UnauthorizedAccessException("You are not assigned to this course and cannot create quizzes for it");
        }

        int totalMarks = request.getQuestions().stream()
                .mapToInt(QuizCreateRequest.QuestionRequest::getMarks)
                .sum();

        Quiz quiz = Quiz.builder()
                .title(request.getTitle())
                .course(course)
                .createdBy(faculty)
                .totalMarks(totalMarks)
                .durationMinutes(request.getDurationMinutes())
                .build();
        quiz = quizRepository.save(quiz);

        for (QuizCreateRequest.QuestionRequest qReq : request.getQuestions()) {
            long correctCount = qReq.getOptions().stream()
                    .filter(QuizCreateRequest.OptionRequest::getIsCorrect)
                    .count();
            if (correctCount != 1) {
                throw new InvalidRequestException(
                        "Question '" + qReq.getQuestionText() + "' must have exactly one correct option");
            }

            QuizQuestion question = QuizQuestion.builder()
                    .quiz(quiz)
                    .questionText(qReq.getQuestionText())
                    .marks(qReq.getMarks())
                    .build();
            question = quizQuestionRepository.save(question);

            for (QuizCreateRequest.OptionRequest oReq : qReq.getOptions()) {
                QuizOption option = QuizOption.builder()
                        .question(question)
                        .optionText(oReq.getOptionText())
                        .isCorrect(oReq.getIsCorrect())
                        .build();
                quizOptionRepository.save(option);
            }
        }

        return getQuizById(quiz.getId(), true);
    }

    @Override
    public void deleteQuiz(Long id) {
        Quiz quiz = quizRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Quiz", "id", id));
        quizRepository.delete(quiz);
    }

    @Override
    @Transactional(readOnly = true)
    public QuizResponse getQuizById(Long id, boolean includeCorrectAnswers) {
        Quiz quiz = quizRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Quiz", "id", id));
        return toResponse(quiz, includeCorrectAnswers);
    }

    @Override
    @Transactional(readOnly = true)
    public List<QuizResponse> getQuizzesByCourse(Long courseId) {
        return quizRepository.findByCourseId(courseId).stream()
                .map(q -> toResponse(q, false))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<QuizResponse> getQuizzesByFaculty(Long facultyId) {
        return quizRepository.findByCreatedById(facultyId).stream()
                .map(q -> toResponse(q, true))
                .collect(Collectors.toList());
    }

    // ---------- Quiz Attempt & Automatic Evaluation ----------

    @Override
    public QuizResultResponse attemptQuiz(Long quizId, QuizAttemptRequest request, Long studentId) {
        Quiz quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new ResourceNotFoundException("Quiz", "id", quizId));
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student", "id", studentId));

        // Enforce: student must be enrolled in the course this quiz belongs to
        boolean isEnrolled = enrollmentRepository.existsByStudentIdAndCourseId(studentId, quiz.getCourse().getId());
        if (!isEnrolled) {
            throw new UnauthorizedAccessException("You are not enrolled in the course this quiz belongs to");
        }

        if (quizResultRepository.existsByStudentIdAndQuizId(studentId, quizId)) {
            throw new DuplicateResourceException("You have already attempted this quiz");
        }

        List<QuizQuestion> questions = quizQuestionRepository.findByQuizId(quizId);
        Map<Long, Long> submittedAnswers = request.getAnswers().stream()
                .collect(Collectors.toMap(
                        QuizAttemptRequest.AnswerEntry::getQuestionId,
                        QuizAttemptRequest.AnswerEntry::getSelectedOptionId));

        int marksObtained = 0;

        for (QuizQuestion question : questions) {
            Long selectedOptionId = submittedAnswers.get(question.getId());
            if (selectedOptionId == null) continue;

            List<QuizOption> options = quizOptionRepository.findByQuestionId(question.getId());
            boolean isCorrect = options.stream()
                    .anyMatch(o -> o.getId().equals(selectedOptionId) && Boolean.TRUE.equals(o.getIsCorrect()));

            if (isCorrect) {
                marksObtained += question.getMarks();
            }
        }

        QuizResult result = QuizResult.builder()
                .student(student)
                .quiz(quiz)
                .marksObtained(marksObtained)
                .totalMarks(quiz.getTotalMarks())
                .attemptedAt(LocalDateTime.now())
                .build();

        return toResultResponse(quizResultRepository.save(result));
    }

    @Override
    @Transactional(readOnly = true)
    public List<QuizResultResponse> getResultsForStudent(Long studentId) {
        return quizResultRepository.findByStudentId(studentId).stream()
                .map(this::toResultResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<QuizResultResponse> getResultsForQuiz(Long quizId) {
        return quizResultRepository.findByQuizId(quizId).stream()
                .map(this::toResultResponse)
                .collect(Collectors.toList());
    }

    // ---------- Mappers ----------

    private QuizResponse toResponse(Quiz quiz, boolean includeCorrectAnswers) {
        List<QuizQuestion> questions = quizQuestionRepository.findByQuizId(quiz.getId());

        List<QuizResponse.QuestionResponse> questionResponses = new ArrayList<>();
        for (QuizQuestion question : questions) {
            List<QuizOption> options = quizOptionRepository.findByQuestionId(question.getId());

            List<QuizResponse.OptionResponse> optionResponses = options.stream()
                    .map(o -> QuizResponse.OptionResponse.builder()
                            .id(o.getId())
                            .optionText(o.getOptionText())
                            .build())
                    .collect(Collectors.toList());

            questionResponses.add(QuizResponse.QuestionResponse.builder()
                    .id(question.getId())
                    .questionText(question.getQuestionText())
                    .marks(question.getMarks())
                    .options(optionResponses)
                    .build());
        }

        return QuizResponse.builder()
                .id(quiz.getId())
                .title(quiz.getTitle())
                .courseId(quiz.getCourse().getId())
                .courseName(quiz.getCourse().getCourseName())
                .totalMarks(quiz.getTotalMarks())
                .durationMinutes(quiz.getDurationMinutes())
                .questions(questionResponses)
                .build();
    }

    private QuizResultResponse toResultResponse(QuizResult result) {
        double percentage = result.getTotalMarks() == 0 ? 0.0 :
                Math.round((result.getMarksObtained() * 10000.0) / result.getTotalMarks()) / 100.0;

        return QuizResultResponse.builder()
                .id(result.getId())
                .quizId(result.getQuiz().getId())
                .quizTitle(result.getQuiz().getTitle())
                .studentId(result.getStudent().getId())
                .studentName(result.getStudent().getUser().getName())
                .marksObtained(result.getMarksObtained())
                .totalMarks(result.getTotalMarks())
                .percentage(percentage)
                .attemptedAt(result.getAttemptedAt())
                .build();
    }
}
