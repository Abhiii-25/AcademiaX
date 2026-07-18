package com.academiax.service.impl;

import com.academiax.dto.request.TimetableRequest;
import com.academiax.dto.response.TimetableResponse;
import com.academiax.entity.Course;
import com.academiax.entity.Department;
import com.academiax.entity.Faculty;
import com.academiax.entity.Timetable;
import com.academiax.exception.ResourceNotFoundException;
import com.academiax.repository.CourseRepository;
import com.academiax.repository.DepartmentRepository;
import com.academiax.repository.FacultyRepository;
import com.academiax.repository.TimetableRepository;
import com.academiax.service.TimetableService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class TimetableServiceImpl implements TimetableService {

    private final TimetableRepository timetableRepository;
    private final DepartmentRepository departmentRepository;
    private final CourseRepository courseRepository;
    private final FacultyRepository facultyRepository;

    @Override
    public TimetableResponse createTimetableEntry(TimetableRequest request) {
        Department department = departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Department", "id", request.getDepartmentId()));
        Course course = courseRepository.findById(request.getCourseId())
                .orElseThrow(() -> new ResourceNotFoundException("Course", "id", request.getCourseId()));
        Faculty faculty = facultyRepository.findById(request.getFacultyId())
                .orElseThrow(() -> new ResourceNotFoundException("Faculty", "id", request.getFacultyId()));

        Timetable entry = Timetable.builder()
                .department(department)
                .year(request.getYear())
                .semester(request.getSemester())
                .course(course)
                .faculty(faculty)
                .dayOfWeek(request.getDayOfWeek())
                .startTime(request.getStartTime())
                .endTime(request.getEndTime())
                .room(request.getRoom())
                .build();

        return toResponse(timetableRepository.save(entry));
    }

    @Override
    public TimetableResponse updateTimetableEntry(Long id, TimetableRequest request) {
        Timetable entry = timetableRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Timetable", "id", id));

        Department department = departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Department", "id", request.getDepartmentId()));
        Course course = courseRepository.findById(request.getCourseId())
                .orElseThrow(() -> new ResourceNotFoundException("Course", "id", request.getCourseId()));
        Faculty faculty = facultyRepository.findById(request.getFacultyId())
                .orElseThrow(() -> new ResourceNotFoundException("Faculty", "id", request.getFacultyId()));

        entry.setDepartment(department);
        entry.setYear(request.getYear());
        entry.setSemester(request.getSemester());
        entry.setCourse(course);
        entry.setFaculty(faculty);
        entry.setDayOfWeek(request.getDayOfWeek());
        entry.setStartTime(request.getStartTime());
        entry.setEndTime(request.getEndTime());
        entry.setRoom(request.getRoom());

        return toResponse(timetableRepository.save(entry));
    }

    @Override
    public void deleteTimetableEntry(Long id) {
        Timetable entry = timetableRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Timetable", "id", id));
        timetableRepository.delete(entry);
    }

    @Override
    @Transactional(readOnly = true)
    public List<TimetableResponse> filterTimetable(Long departmentId, Integer year, Integer semester) {
        List<Timetable> entries;
        if (departmentId != null && year != null && semester != null) {
            entries = timetableRepository.findByDepartmentIdAndYearAndSemester(departmentId, year, semester);
        } else if (departmentId != null) {
            entries = timetableRepository.findByDepartmentId(departmentId);
        } else {
            entries = timetableRepository.findAll();
        }
        return entries.stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<TimetableResponse> getTimetableForFaculty(Long facultyId) {
        return timetableRepository.findByFacultyId(facultyId).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    private TimetableResponse toResponse(Timetable entry) {
        return TimetableResponse.builder()
                .id(entry.getId())
                .departmentName(entry.getDepartment().getName())
                .year(entry.getYear())
                .semester(entry.getSemester())
                .courseName(entry.getCourse().getCourseName())
                .courseCode(entry.getCourse().getCourseCode())
                .facultyName(entry.getFaculty().getUser().getName())
                .dayOfWeek(entry.getDayOfWeek())
                .startTime(entry.getStartTime())
                .endTime(entry.getEndTime())
                .room(entry.getRoom())
                .build();
    }
}
