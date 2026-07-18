package com.academiax.service;

import com.academiax.dto.request.AnnouncementRequest;
import com.academiax.dto.response.AnnouncementResponse;

import java.util.List;

public interface AnnouncementService {
    AnnouncementResponse createAnnouncement(AnnouncementRequest request, Long postedByUserId);
    void deleteAnnouncement(Long id);
    List<AnnouncementResponse> getAllAnnouncements();
    List<AnnouncementResponse> getAnnouncementsForDepartment(Long departmentId);
    List<AnnouncementResponse> getRecentAnnouncements(int limit);
}
