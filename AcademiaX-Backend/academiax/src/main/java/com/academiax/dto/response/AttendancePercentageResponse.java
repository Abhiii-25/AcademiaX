package com.academiax.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AttendancePercentageResponse {
    private Long courseId;
    private String courseName;
    private long totalClasses;
    private long presentCount;
    private long absentCount;
    private double percentage;
}
