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
public class FacultyDashboardResponse {
    private List<CourseResponse> assignedCourses;
    private long todaysClassesMarked;
    private long uploadedMaterialsCount;
    private long pendingQuizzesCount;
    private long totalStudentCount;
}
