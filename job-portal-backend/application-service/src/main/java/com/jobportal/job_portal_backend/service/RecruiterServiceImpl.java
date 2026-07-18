package com.jobportal.job_portal_backend.service;

import com.jobportal.job_portal_backend.dto.ApplicationDto;
import com.jobportal.job_portal_backend.dto.CompanyDto;
import com.jobportal.job_portal_backend.dto.mapper.PortalMapper;
import com.jobportal.job_portal_backend.entity.*;
import com.jobportal.job_portal_backend.exception.BadRequestException;
import com.jobportal.job_portal_backend.exception.ForbiddenException;
import com.jobportal.job_portal_backend.exception.ResourceNotFoundException;
import com.jobportal.job_portal_backend.repository.ApplicationRepository;
import com.jobportal.job_portal_backend.repository.UserRepository;
import com.jobportal.job_portal_backend.kafka.event.ApplicationStatusEvent;
import com.jobportal.job_portal_backend.kafka.producer.KafkaProducerService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.core.io.Resource;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class RecruiterServiceImpl implements RecruiterService {

    private final UserRepository userRepository;
    private final ApplicationRepository applicationRepository;
    private final PortalMapper portalMapper;
    private final FileStorageService fileStorageService;
    private final KafkaProducerService kafkaProducerService;

    @Override
    public CompanyDto createCompany(CompanyDto dto, Authentication authentication) {
        throw new UnsupportedOperationException("Companies managed in job-service");
    }

    @Override
    public java.util.List<CompanyDto> getMyCompanies(Authentication authentication) {
        throw new UnsupportedOperationException("Companies managed in job-service");
    }

    @Override
    public Page<ApplicationDto> getApplicationByJobId(Long jobId, Pageable pageable) {
        log.info("Fetching applications for job id: {}", jobId);
        Page<Application> applications = applicationRepository.findByJobId(jobId, pageable);
        return applications.map(portalMapper::toApplicationDto);
    }

    @Override
    public void deleteJob(Long jobId, Authentication authentication) {
        throw new UnsupportedOperationException("Jobs managed in job-service");
    }

    @Override
    @Transactional
    public void updateStatus(Long applicationId, String status, Authentication authentication) {
        String email = authentication.getName();
        log.info("Recruiter {} updating application: {} to status: {}", email, applicationId, status);
        User recruiter = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found"));

        if (!application.getJob().getCompany().getRecruiter().getId().equals(recruiter.getId())) {
            throw new ForbiddenException("Unauthorized to modify this application");
        }

        try {
            ApplicationStatus newStatus = ApplicationStatus.valueOf(status.toUpperCase());
            application.setStatus(newStatus);
            applicationRepository.save(application);
            log.info("Application {} status updated to {}", applicationId, status);

            // Trigger notification event for SHORTLISTED or REJECTED
            if (newStatus == ApplicationStatus.SHORTLISTED || newStatus == ApplicationStatus.REJECTED) {
                try {
                    ApplicationStatusEvent event = ApplicationStatusEvent.builder()
                            .applicationId(application.getId())
                            .candidateEmail(application.getCandidate().getEmail())
                            .candidateName(application.getCandidate().getName())
                            .jobTitle(application.getJob().getTitle())
                            .status(newStatus.name())
                            .companyName(application.getJob().getCompany() != null ? application.getJob().getCompany().getName() : "Company")
                            .build();
                    kafkaProducerService.sendApplicationStatusEvent(event);
                } catch (Exception ex) {
                    log.error("Failed to publish ApplicationStatusEvent to Kafka", ex);
                }
            }
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("Invalid status value: " + status);
        }
    }

    @Override
    public void deleteCompany(Long companyId, Authentication authentication) {
        throw new UnsupportedOperationException("Companies managed in job-service");
    }

    @Override
    public Resource downloadApplicationResume(Long applicationId, Authentication authentication) {
        String email = authentication.getName();
        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found"));
        
        User recruiter = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
                
        if (application.getJob() == null || application.getJob().getCompany() == null || 
            !application.getJob().getCompany().getRecruiter().getId().equals(recruiter.getId())) {
            throw new ForbiddenException("Unauthorized access to application resume");
        }
        
        if (application.getResumeUrl() == null || application.getResumeUrl().isEmpty()) {
            throw new BadRequestException("No resume uploaded for this application");
        }
        
        return fileStorageService.loadFileAsResource(application.getResumeUrl());
    }
}
