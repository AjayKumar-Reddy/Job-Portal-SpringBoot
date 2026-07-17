package com.jobportal.job_portal_backend.service;

import com.jobportal.job_portal_backend.dto.NotificationResponse;
import com.jobportal.job_portal_backend.dto.mapper.PortalMapper;
import com.jobportal.job_portal_backend.entity.Notification;
import com.jobportal.job_portal_backend.entity.User;
import com.jobportal.job_portal_backend.exception.ForbiddenException;
import com.jobportal.job_portal_backend.exception.ResourceNotFoundException;
import com.jobportal.job_portal_backend.repository.NotificationRepository;
import com.jobportal.job_portal_backend.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.core.Authentication;

import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class NotificationServiceImplTest {

    @Mock
    private NotificationRepository notificationRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private PortalMapper portalMapper;

    @Mock
    private Authentication authentication;

    private NotificationServiceImpl notificationService;

    private User recipient;
    private Notification notification;

    @BeforeEach
    void setUp() {
        notificationService = new NotificationServiceImpl(notificationRepository, userRepository, portalMapper);

        recipient = new User();
        recipient.setId(1L);
        recipient.setEmail("user@example.com");

        notification = Notification.builder()
                .id(10L)
                .recipient(recipient)
                .title("New Alert")
                .message("Test message")
                .isRead(false)
                .createdAt(LocalDateTime.now())
                .build();
    }

    @Test
    void testCreateNotification() {
        notificationService.createNotification(recipient, "New Alert", "Test message");
        verify(notificationRepository, times(1)).save(any(Notification.class));
    }

    @Test
    void testGetNotificationsForUser() {
        when(authentication.getName()).thenReturn("user@example.com");
        when(userRepository.findByEmail("user@example.com")).thenReturn(Optional.of(recipient));
        when(notificationRepository.findByRecipientIdOrderByCreatedAtDesc(1L))
                .thenReturn(Collections.singletonList(notification));

        NotificationResponse response = NotificationResponse.builder()
                .id(10L)
                .title("New Alert")
                .message("Test message")
                .read(false)
                .build();
        when(portalMapper.toNotificationResponse(notification)).thenReturn(response);

        List<NotificationResponse> result = notificationService.getNotificationsForUser(authentication);

        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals("New Alert", result.get(0).getTitle());
    }

    @Test
    void testMarkAsRead() {
        when(authentication.getName()).thenReturn("user@example.com");
        when(userRepository.findByEmail("user@example.com")).thenReturn(Optional.of(recipient));
        when(notificationRepository.findById(10L)).thenReturn(Optional.of(notification));

        notificationService.markAsRead(10L, authentication);

        assertTrue(notification.isRead());
        verify(notificationRepository, times(1)).save(notification);
    }

    @Test
    void testMarkAsReadUnauthorized() {
        User otherUser = new User();
        otherUser.setId(2L);
        otherUser.setEmail("other@example.com");

        when(authentication.getName()).thenReturn("other@example.com");
        when(userRepository.findByEmail("other@example.com")).thenReturn(Optional.of(otherUser));
        when(notificationRepository.findById(10L)).thenReturn(Optional.of(notification));

        assertThrows(ForbiddenException.class, () -> {
            notificationService.markAsRead(10L, authentication);
        });

        verify(notificationRepository, never()).save(any());
    }

    @Test
    void testMarkAllAsRead() {
        when(authentication.getName()).thenReturn("user@example.com");
        when(userRepository.findByEmail("user@example.com")).thenReturn(Optional.of(recipient));
        when(notificationRepository.findByRecipientIdOrderByCreatedAtDesc(1L))
                .thenReturn(Collections.singletonList(notification));

        notificationService.markAllAsRead(authentication);

        assertTrue(notification.isRead());
        verify(notificationRepository, times(1)).saveAll(anyList());
    }

    @Test
    void testDeleteNotification() {
        when(authentication.getName()).thenReturn("user@example.com");
        when(userRepository.findByEmail("user@example.com")).thenReturn(Optional.of(recipient));
        when(notificationRepository.findById(10L)).thenReturn(Optional.of(notification));

        notificationService.deleteNotification(10L, authentication);

        verify(notificationRepository, times(1)).delete(notification);
    }

    @Test
    void testDeleteNotificationUnauthorized() {
        User otherUser = new User();
        otherUser.setId(2L);
        otherUser.setEmail("other@example.com");

        when(authentication.getName()).thenReturn("other@example.com");
        when(userRepository.findByEmail("other@example.com")).thenReturn(Optional.of(otherUser));
        when(notificationRepository.findById(10L)).thenReturn(Optional.of(notification));

        assertThrows(ForbiddenException.class, () -> {
            notificationService.deleteNotification(10L, authentication);
        });

        verify(notificationRepository, never()).delete(any());
    }
}
