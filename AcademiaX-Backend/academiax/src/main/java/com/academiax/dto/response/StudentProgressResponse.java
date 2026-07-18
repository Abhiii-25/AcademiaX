package com.academiax.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.List;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StudentProgressResponse {
    private Long studentId;
    private String studentName;
    private String rollNumber;
    private double overallAttendancePercentage;
    private long coursesEnrolled;
    private long completedQuizzes;
    private double averageQuizScorePercentage;
    private long studyMaterialsAvailable;
    private List<AttendancePercentageResponse> courseWiseAttendance;
    private List<QuizResultResponse> quizHistory;
}
