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
public class StudentDashboardResponse {
    private double overallAttendancePercentage;
    private long enrolledCoursesCount;
    private long studyMaterialsCount;
    private long upcomingQuizzesCount;
    private double averageQuizScorePercentage;
    private List<AnnouncementResponse> recentAnnouncements;
}
