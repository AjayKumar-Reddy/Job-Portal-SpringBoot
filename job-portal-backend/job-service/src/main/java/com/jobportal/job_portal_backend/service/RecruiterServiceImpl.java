package com.jobportal.job_portal_backend.service;

import com.jobportal.job_portal_backend.dto.CompanyDto;
import com.jobportal.job_portal_backend.dto.mapper.PortalMapper;
import com.jobportal.job_portal_backend.entity.Company;
import com.jobportal.job_portal_backend.entity.Job;
import com.jobportal.job_portal_backend.entity.User;
import com.jobportal.job_portal_backend.exception.ForbiddenException;
import com.jobportal.job_portal_backend.exception.ResourceNotFoundException;
import com.jobportal.job_portal_backend.repository.CompanyRepository;
import com.jobportal.job_portal_backend.repository.JobRepository;
import com.jobportal.job_portal_backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class RecruiterServiceImpl implements RecruiterService {

    private final CompanyRepository companyRepository;
    private final UserRepository userRepository;
    private final JobRepository jobRepository;
    private final PortalMapper portalMapper;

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
        return portalMapper.toCompanyDto(saved);
    }

    @Override
    public List<CompanyDto> getMyCompanies(Authentication authentication) {
        String email = authentication.getName();
        User recruiter = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        return companyRepository.findByRecruiter(recruiter)
                .stream()
                .map(portalMapper::toCompanyDto)
                .toList();
    }

    @Override
    public org.springframework.data.domain.Page<com.jobportal.job_portal_backend.dto.ApplicationDto> getApplicationByJobId(Long jobId, org.springframework.data.domain.Pageable pageable) {
        throw new UnsupportedOperationException("Applications managed in application-service");
    }

    @Override
    @Transactional
    @CacheEvict(value = "jobs", allEntries = true)
    public void deleteJob(Long jobId, Authentication authentication) {
        String email = authentication.getName();
        User recruiter = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found"));

        if (!job.getCompany().getRecruiter().getId().equals(recruiter.getId())) {
            throw new ForbiddenException("You are not authorized to delete this job");
        }
        jobRepository.deleteById(jobId);
    }

    @Override
    public void updateStatus(Long applicationId, String status, Authentication authentication) {
        throw new UnsupportedOperationException("Status managed in application-service");
    }

    @Override
    @Transactional
    public void deleteCompany(Long companyId, Authentication authentication) {
        String email = authentication.getName();
        User recruiter = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Company company = companyRepository.findById(companyId)
                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));

        if (!company.getRecruiter().getId().equals(recruiter.getId())) {
            throw new ForbiddenException("Unauthorized to delete this company");
        }
        companyRepository.delete(company);
    }

    @Override
    public org.springframework.core.io.Resource downloadApplicationResume(Long applicationId, Authentication authentication) {
        throw new UnsupportedOperationException("Resumes managed in application-service");
    }
}
