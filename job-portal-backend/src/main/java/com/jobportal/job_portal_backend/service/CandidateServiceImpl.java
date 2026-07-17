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
import com.fasterxml.jackson.databind.ObjectMapper;

@Slf4j
@Service
@RequiredArgsConstructor
public class CandidateServiceImpl implements CandidateService {

    private final ApplicationRepository applicationRepository;
    private final UserRepository userRepository;
    private final PortalMapper portalMapper;
    private final FileStorageService fileStorageService;
    private final AiService aiService;
    private final ObjectMapper objectMapper = new ObjectMapper();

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

        // Parse resume PDF and extract details dynamically
        try {
            String extractedText = "";
            try (org.apache.pdfbox.pdmodel.PDDocument document = org.apache.pdfbox.Loader.loadPDF(file.getBytes())) {
                org.apache.pdfbox.text.PDFTextStripper stripper = new org.apache.pdfbox.text.PDFTextStripper();
                extractedText = stripper.getText(document);
            }

            if (extractedText != null && !extractedText.trim().isEmpty()) {
                log.info("Extracted text from uploaded PDF for candidate: {}", email);
                String jsonResult = aiService.parseResume(extractedText);
                if (jsonResult != null && !jsonResult.trim().isEmpty()) {
                    String cleanJson = jsonResult.replaceAll("```json|```", "").trim();
                    java.util.Map<String, Object> details = objectMapper.readValue(cleanJson, new com.fasterxml.jackson.core.type.TypeReference<java.util.Map<String, Object>>() {});
                    
                    if (details.containsKey("bio") && details.get("bio") != null) {
                        user.setBio(details.get("bio").toString());
                    }
                    if (details.containsKey("skills") && details.get("skills") != null) {
                        user.setSkills(details.get("skills").toString());
                    }
                    if (details.containsKey("location") && details.get("location") != null) {
                        user.setLocation(details.get("location").toString());
                    }
                    if (details.containsKey("mobile") && details.get("mobile") != null) {
                        try {
                            String mobileStr = details.get("mobile").toString().replaceAll("[^0-9]", "");
                            if (!mobileStr.isEmpty()) {
                                user.setMobile(Long.parseLong(mobileStr));
                            }
                        } catch (Exception ex) {
                            log.warn("Failed to parse mobile number: {}", details.get("mobile"));
                        }
                    }
                    if (details.containsKey("name") && details.get("name") != null) {
                        String parsedName = details.get("name").toString();
                        if (user.getName() == null || user.getName().isEmpty() || user.getName().equalsIgnoreCase("Candidate")) {
                            user.setName(parsedName);
                        }
                    }
                }
            }
        } catch (Exception e) {
            log.warn("Resilient resume parsing failed for {}: {}", email, e.getMessage(), e);
        }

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

    @Override
    @Transactional
    public UserDto deleteResume(Authentication authentication) {
        String email = authentication.getName();
        log.info("Deleting resume for candidate: {}", email);
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        user.setResumeUrl(null);
        User updated = userRepository.save(user);
        log.info("Resume successfully deleted for candidate: {}", email);
        return portalMapper.toUserDto(updated);
    }
}
