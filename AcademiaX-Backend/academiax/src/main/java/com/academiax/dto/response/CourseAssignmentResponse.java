package com.academiax.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CourseAssignmentResponse {
    private Long id;
    private Long facultyId;
    private String facultyName;
    private Long courseId;
    private String courseName;
    private String courseCode;
}
