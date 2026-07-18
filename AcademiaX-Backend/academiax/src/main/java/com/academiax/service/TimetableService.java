package com.academiax.service;

import com.academiax.dto.request.TimetableRequest;
import com.academiax.dto.response.TimetableResponse;

import java.util.List;

public interface TimetableService {
    TimetableResponse createTimetableEntry(TimetableRequest request);
    TimetableResponse updateTimetableEntry(Long id, TimetableRequest request);
    void deleteTimetableEntry(Long id);
    List<TimetableResponse> filterTimetable(Long departmentId, Integer year, Integer semester);
    List<TimetableResponse> getTimetableForFaculty(Long facultyId);
}
