package com.academiax.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FacultyResponse {
    private Long id;
    private String name;
    private String email;
    private String phone;
    private String employeeCode;
    private String departmentName;
    private Long departmentId;
    private String designation;
    private String status;
}
