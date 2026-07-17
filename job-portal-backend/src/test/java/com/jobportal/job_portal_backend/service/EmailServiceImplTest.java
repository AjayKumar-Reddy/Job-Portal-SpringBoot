package com.jobportal.job_portal_backend.service;

import jakarta.mail.internet.MimeMessage;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.test.util.ReflectionTestUtils;

import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class EmailServiceImplTest {

    @Mock
    private JavaMailSender mailSender;

    @Mock
    private MimeMessage mimeMessage;

    private EmailServiceImpl emailService;

    @BeforeEach
    void setUp() {
        emailService = new EmailServiceImpl(mailSender);
        ReflectionTestUtils.setField(emailService, "fromEmail", "sender@example.com");
    }

    @Test
    void testSendJobApplicationEmail() {
        when(mailSender.createMimeMessage()).thenReturn(mimeMessage);

        emailService.sendJobApplicationEmail(
                "recruiter@example.com",
                "Alice Recruiter",
                "John Candidate",
                "john@example.com",
                "Software Engineer"
        );

        verify(mailSender, times(1)).createMimeMessage();
        verify(mailSender, times(1)).send(mimeMessage);
    }

    @Test
    void testSendNewJobBroadcastEmail() {
        when(mailSender.createMimeMessage()).thenReturn(mimeMessage);

        emailService.sendNewJobBroadcastEmail(
                "candidate@example.com",
                "John Candidate",
                "Senior Dev",
                "TechCorp",
                "Remote",
                150000.0
        );

        verify(mailSender, times(1)).createMimeMessage();
        verify(mailSender, times(1)).send(mimeMessage);
    }
}
