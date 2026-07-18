package com.jobportal.job_portal_backend.service;

import com.jobportal.job_portal_backend.dto.UserDto;
import com.jobportal.job_portal_backend.dto.mapper.PortalMapper;
import com.jobportal.job_portal_backend.entity.User;
import com.jobportal.job_portal_backend.exception.BadRequestException;
import com.jobportal.job_portal_backend.exception.ResourceNotFoundException;
import com.jobportal.job_portal_backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.Resource;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class CandidateServiceImpl implements CandidateService {

    private final UserRepository userRepository;
    private final PortalMapper portalMapper;
    private final AiClient aiClient;
    private final FileStorageService fileStorageService;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Override
    public org.springframework.data.domain.Page<com.jobportal.job_portal_backend.dto.ApplicationDto> findCandidateById(Authentication authentication, org.springframework.data.domain.Pageable pageable) {
        throw new UnsupportedOperationException("Applications managed in application-service");
    }

    @Override
    @Transactional
    public UserDto uploadResume(MultipartFile file, Authentication authentication) {
        String email = authentication.getName();
        log.info("Uploading and parsing resume for candidate: {}", email);
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        String fileName = fileStorageService.storeFile(file);
        user.setResumeUrl(fileName);

        try {
            String extractedText = "";
            try (org.apache.pdfbox.pdmodel.PDDocument document = org.apache.pdfbox.Loader.loadPDF(file.getBytes())) {
                org.apache.pdfbox.text.PDFTextStripper stripper = new org.apache.pdfbox.text.PDFTextStripper();
                extractedText = stripper.getText(document);
            }

            if (extractedText != null && !extractedText.trim().isEmpty()) {
                log.info("Extracted text from uploaded PDF for candidate: {}", email);
                String jsonResult = aiClient.parseResume(Map.of("text", extractedText));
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
        log.info("Resume successfully uploaded and candidate profile updated: {}", email);
        return portalMapper.toUserDto(updated);
    }

    @Override
    public Resource downloadResume(Authentication authentication) {
        String email = authentication.getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (user.getResumeUrl() == null || user.getResumeUrl().isEmpty()) {
            throw new BadRequestException("No resume has been uploaded yet");
        }

        return fileStorageService.loadFileAsResource(user.getResumeUrl());
    }

    @Override
    public org.springframework.core.io.Resource downloadApplicationResume(Long applicationId, Authentication authentication) {
        throw new UnsupportedOperationException("Resumes managed in application-service");
    }
}
