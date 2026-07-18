package com.academiax.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StudentResponse {
    private Long id;
    private String name;
    private String email;
    private String phone;
    private String rollNumber;
    private String departmentName;
    private Long departmentId;
    private Integer year;
    private Integer semester;
    private String status;
}
