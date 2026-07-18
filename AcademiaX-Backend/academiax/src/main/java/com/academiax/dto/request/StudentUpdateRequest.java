package com.academiax.dto.request;

import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class StudentUpdateRequest {

    @NotBlank(message = "Name is required")
    private String name;

    @NotBlank(message = "Phone number is required")
    @Pattern(regexp = "^[0-9]{10}$", message = "Phone number must be exactly 10 digits")
    private String phone;

    @NotNull(message = "Year is required")
    @Min(1) @Max(4)
    private Integer year;

    @NotNull(message = "Semester is required")
    @Min(1) @Max(8)
    private Integer semester;
}
