package com.academiax.repository;

import com.academiax.entity.QuizResult;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface QuizResultRepository extends JpaRepository<QuizResult, Long> {
    List<QuizResult> findByStudentId(Long studentId);
    List<QuizResult> findByQuizId(Long quizId);
    Optional<QuizResult> findByStudentIdAndQuizId(Long studentId, Long quizId);
    boolean existsByStudentIdAndQuizId(Long studentId, Long quizId);
    long countByStudentId(Long studentId);
}
