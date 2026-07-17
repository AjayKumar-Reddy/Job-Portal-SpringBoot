package com.jobportal.job_portal_backend.kafka;

import com.jobportal.job_portal_backend.entity.Role;
import com.jobportal.job_portal_backend.entity.User;
import com.jobportal.job_portal_backend.kafka.consumer.KafkaConsumerService;
import com.jobportal.job_portal_backend.kafka.event.JobApplicationEvent;
import com.jobportal.job_portal_backend.kafka.event.NewJobEvent;
import com.jobportal.job_portal_backend.repository.UserRepository;
import com.jobportal.job_portal_backend.service.EmailService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.Collections;
import java.util.Optional;

import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class KafkaConsumerServiceTest {

    @Mock
    private EmailService emailService;

    @Mock
    private UserRepository userRepository;

    @Mock
    private com.jobportal.job_portal_backend.service.NotificationService notificationService;

    private KafkaConsumerService kafkaConsumerService;

    @BeforeEach
    void setUp() {
        kafkaConsumerService = new KafkaConsumerService(emailService, userRepository, notificationService);
    }

    @Test
    void testConsumeJobApplicationEvent() {
        JobApplicationEvent event = JobApplicationEvent.builder()
                .jobId(1L)
                .jobTitle("Engineer")
                .candidateName("John")
                .candidateEmail("john@example.com")
                .recruiterEmail("recruiter@example.com")
                .appliedAt(LocalDateTime.now())
                .build();

        User recruiter = new User();
        recruiter.setName("Alice Recruiter");
        when(userRepository.findByEmail("recruiter@example.com")).thenReturn(Optional.of(recruiter));

        kafkaConsumerService.consumeJobApplicationEvent(event);

        verify(emailService, times(1)).sendJobApplicationEmail(
                eq("recruiter@example.com"),
                eq("Alice Recruiter"),
                eq("John"),
                eq("john@example.com"),
                eq("Engineer")
        );
    }

    @Test
    void testConsumeNewJobEvent() {
        NewJobEvent event = NewJobEvent.builder()
                .jobId(2L)
                .jobTitle("Manager")
                .companyName("TechCorp")
                .location("Remote")
                .salary(100000.0)
                .postedAt(LocalDateTime.now())
                .build();

        User candidate = new User();
        candidate.setName("Bob Candidate");
        candidate.setEmail("bob@example.com");
        when(userRepository.findByRole(Role.CANDIDATE)).thenReturn(Collections.singletonList(candidate));

        kafkaConsumerService.consumeNewJobEvent(event);

        verify(emailService, times(1)).sendNewJobBroadcastEmail(
                eq("bob@example.com"),
                eq("Bob Candidate"),
                eq("Manager"),
                eq("TechCorp"),
                eq("Remote"),
                eq(100000.0)
        );
    }
}
