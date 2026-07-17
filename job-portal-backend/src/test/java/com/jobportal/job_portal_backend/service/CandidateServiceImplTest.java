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
        when(userRepository.save(candidate)).thenReturn(candidate);

        UserDto expectedDto = new UserDto();
        expectedDto.setEmail("candidate@example.com");
        when(portalMapper.toUserDto(candidate)).thenReturn(expectedDto);

        UserDto result = candidateService.uploadResume(file, authentication);

        assertNotNull(result);
        verify(userRepository, times(1)).save(candidate);
    }

    @Test
    void downloadApplicationResume_Success() {
        com.jobportal.job_portal_backend.entity.Application app = new com.jobportal.job_portal_backend.entity.Application();
        app.setId(100L);
        app.setCandidate(candidate);
        app.setResumeUrl("uuid-resume.pdf");

        when(applicationRepository.findById(100L)).thenReturn(Optional.of(app));
        Resource dummyResource = mock(Resource.class);
        when(fileStorageService.loadFileAsResource("uuid-resume.pdf")).thenReturn(dummyResource);

        Resource result = candidateService.downloadApplicationResume(100L, authentication);

        assertNotNull(result);
        assertEquals(dummyResource, result);
    }

    @Test
    void downloadApplicationResume_Unauthorized_ThrowsForbiddenException() {
        User otherCandidate = new User();
        otherCandidate.setId(2L);
        otherCandidate.setEmail("other@example.com");

        com.jobportal.job_portal_backend.entity.Application app = new com.jobportal.job_portal_backend.entity.Application();
        app.setId(100L);
        app.setCandidate(otherCandidate);

        when(applicationRepository.findById(100L)).thenReturn(Optional.of(app));

        assertThrows(com.jobportal.job_portal_backend.exception.ForbiddenException.class, () -> 
            candidateService.downloadApplicationResume(100L, authentication)
        );
    }

    @Test
    void downloadApplicationResume_NoResume_ThrowsBadRequestException() {
        com.jobportal.job_portal_backend.entity.Application app = new com.jobportal.job_portal_backend.entity.Application();
        app.setId(100L);
        app.setCandidate(candidate);
        app.setResumeUrl(null);

        when(applicationRepository.findById(100L)).thenReturn(Optional.of(app));

        assertThrows(BadRequestException.class, () -> 
            candidateService.downloadApplicationResume(100L, authentication)
        );
    }
}
