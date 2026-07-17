package com.jobportal.job_portal_backend.service;

import com.jobportal.job_portal_backend.dto.NotificationResponse;
import com.jobportal.job_portal_backend.entity.User;
import org.springframework.security.core.Authentication;

import java.util.List;

public interface NotificationService {
    void createNotification(User recipient, String title, String message);
    List<NotificationResponse> getNotificationsForUser(Authentication authentication);
    void markAsRead(Long notificationId, Authentication authentication);
    void markAllAsRead(Authentication authentication);
    long getUnreadCount(Authentication authentication);
    void deleteNotification(Long id, Authentication authentication);
}
