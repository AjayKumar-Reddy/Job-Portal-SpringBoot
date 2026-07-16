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
import org.springframework.transaction.annotation.Transactional;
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
                .orElseThrow(() -> {
                    log.warn("Candidate application fetch failed: User not found with email: {}", email);
                    return new ResourceNotFoundException("User not found");
                });

        Page<Application> applications = applicationRepository.findByCandidateId(user.getId(), pageable);
        return applications.map(portalMapper::toApplicationDto);
    }

    @Override
    @Transactional
    public UserDto uploadResume(MultipartFile file, Authentication authentication) {
        String email = authentication.getName();
        log.info("Uploading resume for candidate: {}", email);
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        // Store file
        String fileName = fileStorageService.storeFile(file);

        // Update user resumeUrl
        user.setResumeUrl(fileName);
        User updated = userRepository.save(user);

        log.info("Resume successfully uploaded and mapped for candidate: {}", email);
        return portalMapper.toUserDto(updated);
    }

    @Override
    public Resource downloadResume(Authentication authentication) {
        String email = authentication.getName();
        log.info("Downloading resume for candidate: {}", email);
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (user.getResumeUrl() == null || user.getResumeUrl().isEmpty()) {
            throw new BadRequestException("No resume has been uploaded yet");
        }

        return fileStorageService.loadFileAsResource(user.getResumeUrl());
    }

    @Override
    public Resource downloadResumeByCandidateId(Long candidateId, Authentication authentication) {
        log.info("Request by {} to download resume for candidate id: {}", authentication.getName(), candidateId);
        User user = userRepository.findById(candidateId)
                .orElseThrow(() -> new ResourceNotFoundException("Candidate not found"));

        if (user.getResumeUrl() == null || user.getResumeUrl().isEmpty()) {
            throw new BadRequestException("Candidate has not uploaded a resume yet");
        }

        return fileStorageService.loadFileAsResource(user.getResumeUrl());
    }
}
