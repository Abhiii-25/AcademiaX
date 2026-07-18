package com.academiax.service.impl;

import com.academiax.dto.request.AnnouncementRequest;
import com.academiax.dto.response.AnnouncementResponse;
import com.academiax.entity.Announcement;
import com.academiax.entity.Department;
import com.academiax.entity.User;
import com.academiax.exception.ResourceNotFoundException;
import com.academiax.repository.AnnouncementRepository;
import com.academiax.repository.DepartmentRepository;
import com.academiax.repository.UserRepository;
import com.academiax.service.AnnouncementService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class AnnouncementServiceImpl implements AnnouncementService {

    private final AnnouncementRepository announcementRepository;
    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;

    @Override
    public AnnouncementResponse createAnnouncement(AnnouncementRequest request, Long postedByUserId) {
        User postedBy = userRepository.findById(postedByUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", postedByUserId));

        Department department = null;
        if (request.getDepartmentId() != null) {
            department = departmentRepository.findById(request.getDepartmentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Department", "id", request.getDepartmentId()));
        }

        Announcement announcement = Announcement.builder()
                .title(request.getTitle())
                .content(request.getContent())
                .postedBy(postedBy)
                .department(department)
                .build();

        return toResponse(announcementRepository.save(announcement));
    }

    @Override
    public void deleteAnnouncement(Long id) {
        Announcement announcement = announcementRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Announcement", "id", id));
        announcementRepository.delete(announcement);
    }

    @Override
    @Transactional(readOnly = true)
    public List<AnnouncementResponse> getAllAnnouncements() {
        return announcementRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<AnnouncementResponse> getAnnouncementsForDepartment(Long departmentId) {
        return announcementRepository.findByDepartmentIdOrDepartmentIsNullOrderByCreatedAtDesc(departmentId).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<AnnouncementResponse> getRecentAnnouncements(int limit) {
        return announcementRepository.findAllByOrderByCreatedAtDesc().stream()
                .limit(limit)
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    private AnnouncementResponse toResponse(Announcement announcement) {
        return AnnouncementResponse.builder()
                .id(announcement.getId())
                .title(announcement.getTitle())
                .content(announcement.getContent())
                .postedByName(announcement.getPostedBy().getName())
                .departmentName(announcement.getDepartment() != null ? announcement.getDepartment().getName() : "All Departments")
                .createdAt(announcement.getCreatedAt())
                .build();
    }
}
