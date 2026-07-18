package com.jobportal.job_portal_backend.service;

import com.jobportal.job_portal_backend.dto.ApplicationDto;
import com.jobportal.job_portal_backend.dto.CompanyDto;
import com.jobportal.job_portal_backend.dto.mapper.PortalMapper;
import com.jobportal.job_portal_backend.entity.*;
import com.jobportal.job_portal_backend.exception.BadRequestException;
import com.jobportal.job_portal_backend.exception.ForbiddenException;
import com.jobportal.job_portal_backend.exception.ResourceNotFoundException;
import com.jobportal.job_portal_backend.repository.ApplicationRepository;
import com.jobportal.job_portal_backend.repository.CompanyRepository;
import com.jobportal.job_portal_backend.repository.JobRepository;
import com.jobportal.job_portal_backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.core.io.Resource;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class RecruiterServiceImpl implements RecruiterService {

    private final CompanyRepository companyRepository;
    private final UserRepository userRepository;
    private final ApplicationRepository applicationRepository;
    private final JobRepository jobRepository;
    private final PortalMapper portalMapper;
    private final FileStorageService fileStorageService;

    @Override
    @Transactional
    public CompanyDto createCompany(CompanyDto dto, Authentication authentication) {
        String email = authentication.getName();
        log.info("Recruiter {} creating company: {}", email, dto.getName());
        User recruiter = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Company company = Company.builder()
                .name(dto.getName())
                .description(dto.getDescription())
                .location(dto.getLocation())
                .recruiter(recruiter)
                .build();

        Company saved = companyRepository.save(company);
        log.info("Company created successfully: {} with id: {}", saved.getName(), saved.getId());
        return portalMapper.toCompanyDto(saved);
    }

    @Override
    public List<CompanyDto> getMyCompanies(Authentication authentication) {
        String email = authentication.getName();
        log.info("Fetching companies for recruiter: {}", email);
        User recruiter = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        return companyRepository.findByRecruiter(recruiter)
                .stream()
                .map(portalMapper::toCompanyDto)
                .toList();
    }

    @Override
    public Page<ApplicationDto> getApplicationByJobId(Long jobId, Pageable pageable) {
        log.info("Fetching applications for job id: {}", jobId);
        Page<Application> applications = applicationRepository.findByJobId(jobId, pageable);
        return applications.map(portalMapper::toApplicationDto);
    }

    @Override
    @Transactional
    @CacheEvict(value = "jobs", allEntries = true)
    public void deleteJob(Long jobId, Authentication authentication) {
        String email = authentication.getName();
        log.info("Recruiter {} requesting deletion of job: {}", email, jobId);
        User recruiter = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found"));

        // Check authorization via Company's recruiter
        if (!job.getCompany().getRecruiter().getId().equals(recruiter.getId())) {
            log.warn("Unauthorized attempt by {} to delete job: {}", email, jobId);
            throw new ForbiddenException("You are not authorized to delete this job");
        }
        jobRepository.deleteById(jobId);
        log.info("Job {} deleted successfully", jobId);
    }

    @Override
    @Transactional
    public void updateStatus(Long applicationId, String status, Authentication authentication) {
        String email = authentication.getName();
        log.info("Recruiter {} requesting status update for application: {} to status: {}", email, applicationId, status);
        User recruiter = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found"));

        // Authorization check: Ensure the job belongs to this recruiter's company
        if (!application.getJob().getCompany().getRecruiter().getId().equals(recruiter.getId())) {
            log.warn("Unauthorized attempt by {} to update application: {}", email, applicationId);
            throw new ForbiddenException("Unauthorized to modify this application");
        }
        try {
            application.setStatus(ApplicationStatus.valueOf(status.toUpperCase()));
            applicationRepository.save(application);
            log.info("Application {} status updated to {}", applicationId, status);
        } catch (IllegalArgumentException e) {
            log.warn("Invalid status value provided: {}", status);
            throw new BadRequestException("Invalid status value: " + status);
        }
    }

    @Override
    @Transactional
    public void deleteCompany(Long companyId, Authentication authentication) {
        String email = authentication.getName();
        log.info("Recruiter {} requesting deletion of company: {}", email, companyId);
        User recruiter = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Company company = companyRepository.findById(companyId)
                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));

        if (!company.getRecruiter().getId().equals(recruiter.getId())) {
            log.warn("Unauthorized attempt by {} to delete company: {}", email, companyId);
            throw new ForbiddenException("Unauthorized to delete this company");
        }

        companyRepository.delete(company);
        log.info("Company {} deleted successfully", companyId);
    }

    @Override
    public Resource downloadApplicationResume(Long applicationId, Authentication authentication) {
        String email = authentication.getName();
        log.info("Recruiter {} requesting to download resume for application id: {}", email, applicationId);
        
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
