package com.jobportal.job_portal_backend.service;

import com.jobportal.job_portal_backend.dto.JobResponse;
import com.jobportal.job_portal_backend.dto.mapper.PortalMapper;
import com.jobportal.job_portal_backend.entity.Job;
import com.jobportal.job_portal_backend.entity.User;
import com.jobportal.job_portal_backend.repository.JobRepository;
import com.jobportal.job_portal_backend.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.security.core.Authentication;

import java.util.Collections;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class AiServiceImplTest {

    @Mock
    private ChatClient googleChatClient;

    @Mock
    private ChatClient ollamaChatClient;

    @Mock
    private JobRepository jobRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private PortalMapper portalMapper;

    @Mock
    private Authentication authentication;

    private AiServiceImpl aiService;
    private User candidate;
    private Job job;

    @BeforeEach
    void setUp() {
        aiService = new AiServiceImpl(googleChatClient, ollamaChatClient, jobRepository, userRepository, portalMapper);
        
        candidate = new User();
        candidate.setId(1L);
        candidate.setName("Candidate Name");
        candidate.setEmail("candidate@example.com");
        candidate.setBio("Skills: Java, React");

        job = new Job();
        job.setId(2L);
        job.setTitle("Java Developer");
    }

    @Test
    void testParseResumeFallback() {
        String result = aiService.parseResume("John Doe (Parsed Demo)\nresume text content");
        assertNotNull(result);
        assertTrue(result.contains("John Doe (Parsed Demo)"));
    }

    @Test
    void testRecommendJobsFallback() {
        when(authentication.getName()).thenReturn("candidate@example.com");
        when(userRepository.findByEmail("candidate@example.com")).thenReturn(Optional.of(candidate));
        when(jobRepository.findAll()).thenReturn(Collections.singletonList(job));
        when(portalMapper.toJobResponse(job)).thenReturn(JobResponse.builder().id(2L).title("Java Developer").build());

        List<JobResponse> result = aiService.recommendJobs(authentication);
        assertNotNull(result);
        assertFalse(result.isEmpty());
        assertEquals("Java Developer", result.get(0).getTitle());
    }

    @Test
    void testGenerateCoverLetterFallback() {
        when(authentication.getName()).thenReturn("candidate@example.com");
        when(userRepository.findByEmail("candidate@example.com")).thenReturn(Optional.of(candidate));
        when(jobRepository.findById(2L)).thenReturn(Optional.of(job));

        String result = aiService.generateCoverLetter(2L, authentication);
        assertNotNull(result);
        assertTrue(result.contains("Java Developer"));
    }
}
