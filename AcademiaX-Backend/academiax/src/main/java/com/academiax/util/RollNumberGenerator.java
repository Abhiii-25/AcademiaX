package com.academiax.util;

import com.academiax.constant.DepartmentCode;
import com.academiax.entity.Department;
import com.academiax.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * Automatically generates the next available roll number for a student
 * based on their department. Format: <PREFIX><3-digit-sequence>
 * e.g. CS001, CS002, IT001, EC001
 *
 * The Admin never supplies a roll number manually - this class computes
 * the next available one by inspecting existing roll numbers for the
 * department, sorted in descending order.
 */
@Component
@RequiredArgsConstructor
public class RollNumberGenerator {

    private final StudentRepository studentRepository;

    public String generateNextRollNumber(Department department) {
        String prefix = DepartmentCode.prefixFor(department.getCode());

        List<String> existingRollNumbers =
                studentRepository.findRollNumbersByDepartmentOrderDesc(department.getId());

        int nextSequence = 1;

        for (String rollNumber : existingRollNumbers) {
            if (rollNumber != null && rollNumber.startsWith(prefix)) {
                String numericPart = rollNumber.substring(prefix.length());
                try {
                    int currentSeq = Integer.parseInt(numericPart);
                    nextSequence = currentSeq + 1;
                    break; // list is already ordered desc, so first match is the highest
                } catch (NumberFormatException ignored) {
                    // skip malformed roll numbers and continue scanning
                }
            }
        }

        return prefix + String.format("%03d", nextSequence);
    }
}
