package com.jobportal.job_portal_backend.service;

import com.jobportal.job_portal_backend.dto.UserDto;
import com.jobportal.job_portal_backend.dto.mapper.PortalMapper;
import com.jobportal.job_portal_backend.entity.Role;
import com.jobportal.job_portal_backend.entity.User;
import com.jobportal.job_portal_backend.exception.BadRequestException;
import com.jobportal.job_portal_backend.exception.ResourceNotFoundException;
import com.jobportal.job_portal_backend.repository.ApplicationRepository;
import com.jobportal.job_portal_backend.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.core.io.Resource;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.core.Authentication;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CandidateServiceImplTest {

    @Mock
    private ApplicationRepository applicationRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private PortalMapper portalMapper;

    @Mock
    private FileStorageService fileStorageService;

    @Mock
    private AiService aiService;

    @Mock
    private ObjectMapper objectMapper;

    @InjectMocks
    private CandidateServiceImpl candidateService;

    private User candidate;
    private Authentication authentication;

    @BeforeEach
    void setUp() {
        candidate = new User();
        candidate.setId(1L);
        candidate.setEmail("candidate@example.com");
        candidate.setRole(Role.CANDIDATE);

        authentication = mock(Authentication.class);
        when(authentication.getName()).thenReturn("candidate@example.com");
    }

    @Test
    void uploadResume_Success() {
        MockMultipartFile file = new MockMultipartFile("file", "resume.pdf", "application/pdf", "dummy pdf content".getBytes());
        when(userRepository.findByEmail("candidate@example.com")).thenReturn(Optional.of(candidate));
        when(fileStorageService.storeFile(file)).thenReturn("uuid-resume.pdf");
        when(userRepository.save(candidate)).thenReturn(candidate);

        UserDto expectedDto = new UserDto();
        expectedDto.setEmail("candidate@example.com");
        expectedDto.setResumeUrl("uuid-resume.pdf");
        when(portalMapper.toUserDto(candidate)).thenReturn(expectedDto);

        UserDto result = candidateService.uploadResume(file, authentication);

        assertNotNull(result);
        assertEquals("uuid-resume.pdf", result.getResumeUrl());
        verify(fileStorageService, times(1)).storeFile(file);
        verify(userRepository, times(1)).save(candidate);
    }

    @Test
    void downloadResume_Success() {
        candidate.setResumeUrl("uuid-resume.pdf");
        when(userRepository.findByEmail("candidate@example.com")).thenReturn(Optional.of(candidate));
        Resource dummyResource = mock(Resource.class);
        when(fileStorageService.loadFileAsResource("uuid-resume.pdf")).thenReturn(dummyResource);

        Resource result = candidateService.downloadResume(authentication);

        assertNotNull(result);
        assertEquals(dummyResource, result);
    }

    @Test
    void downloadResume_NoResumeUploaded_ThrowsBadRequestException() {
        candidate.setResumeUrl(null); // No resume uploaded
        when(userRepository.findByEmail("candidate@example.com")).thenReturn(Optional.of(candidate));

        assertThrows(BadRequestException.class, () -> candidateService.downloadResume(authentication));
    }

    @Test
    void deleteResume_Success() {
        when(userRepository.findByEmail("candidate@example.com")).thenReturn(Optional.of(candidate));
        when(userRepository.save(candidate)).thenReturn(candidate);
        
        UserDto expectedDto = new UserDto();
        expectedDto.setEmail("candidate@example.com");
        expectedDto.setResumeUrl(null);
        when(portalMapper.toUserDto(candidate)).thenReturn(expectedDto);
        
        UserDto result = candidateService.deleteResume(authentication);
        
        assertNotNull(result);
        assertNull(result.getResumeUrl());
        verify(userRepository, times(1)).save(candidate);
    }
}
