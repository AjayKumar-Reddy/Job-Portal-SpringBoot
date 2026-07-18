package com.jobportal.job_portal_backend.service;

import com.jobportal.job_portal_backend.dto.ApplicationDto;
import com.jobportal.job_portal_backend.dto.UserDto;
import com.jobportal.job_portal_backend.dto.mapper.PortalMapper;
import com.jobportal.job_portal_backend.entity.Application;
import com.jobportal.job_portal_backend.entity.User;
import com.jobportal.job_portal_backend.exception.BadRequestException;
import com.jobportal.job_portal_backend.exception.ResourceNotFoundException;
import com.jobportal.job_portal_backend.repository.ApplicationRepository;
import com.jobportal.job_portal_backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.Resource;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Slf4j
@Service
@RequiredArgsConstructor
public class CandidateServiceImpl implements CandidateService {

    private final ApplicationRepository applicationRepository;
    private final UserRepository userRepository;
    private final PortalMapper portalMapper;
    private final FileStorageService fileStorageService;

    @Override
    public Page<ApplicationDto> findCandidateById(Authentication authentication, Pageable pageable) {
        String email = authentication.getName();
        log.info("Fetching candidate applications for: {}", email);
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Page<Application> applications = applicationRepository.findByCandidateId(user.getId(), pageable);
        return applications.map(portalMapper::toApplicationDto);
    }

    @Override
    public UserDto uploadResume(MultipartFile file, Authentication authentication) {
        throw new UnsupportedOperationException("Upload resume managed in user-service");
    }

    @Override
    public Resource downloadApplicationResume(Long applicationId, Authentication authentication) {
        String email = authentication.getName();
        log.info("Candidate {} requesting download for application id: {}", email, applicationId);
        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found"));

        if (!application.getCandidate().getEmail().equals(email)) {
            throw new com.jobportal.job_portal_backend.exception.ForbiddenException("Unauthorized access to application resume");
        }

        if (application.getResumeUrl() == null || application.getResumeUrl().isEmpty()) {
            throw new BadRequestException("No resume uploaded for this application");
        }

        return fileStorageService.loadFileAsResource(application.getResumeUrl());
    }
}
