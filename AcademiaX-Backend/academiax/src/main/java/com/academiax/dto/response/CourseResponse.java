package com.academiax.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CourseResponse {
    private Long id;
    private String courseName;
    private String courseCode;
    private String description;
    private Integer credits;
    private String departmentName;
    private Long departmentId;
    private Integer semester;
    private long enrolledStudentCount;
}
