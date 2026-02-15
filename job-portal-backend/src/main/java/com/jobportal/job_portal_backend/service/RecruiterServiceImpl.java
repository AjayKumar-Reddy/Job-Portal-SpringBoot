package com.jobportal.job_portal_backend.service;

import com.jobportal.job_portal_backend.dto.ApplicationDto;
import com.jobportal.job_portal_backend.dto.CompanyDto;
import com.jobportal.job_portal_backend.dto.UserDto;
import com.jobportal.job_portal_backend.entity.*;
import com.jobportal.job_portal_backend.repository.ApplicationRepository;
import com.jobportal.job_portal_backend.repository.CompanyRepository;
import com.jobportal.job_portal_backend.repository.JobRepository;
import com.jobportal.job_portal_backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class RecruiterServiceImpl implements RecruiterService {

    private final CompanyRepository companyRepository;
    private final UserRepository userRepository;
    private final ApplicationRepository applicationRepository;
    private final JobRepository jobRepository;

    @Override
    public CompanyDto createCompany(CompanyDto dto, Authentication authentication) {

        String email = authentication.getName();
        User recruiter = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Company company = Company.builder()
                .name(dto.getName())
                .description(dto.getDescription())
                .location(dto.getLocation())
                .recruiter(recruiter)
                .build();

        Company saved = companyRepository.save(company);

        return mapToDto(saved);
    }

    @Override
    public List<CompanyDto> getMyCompanies(Authentication authentication) {

        String email = authentication.getName();
        User recruiter = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return companyRepository.findByRecruiter(recruiter)
                .stream()
                .map(this::mapToDto)
                .toList();
    }

    @Override
    public Page<ApplicationDto> getApplicationByJobId(Long jobId, Pageable pageable) {

        Page<Application> applications = applicationRepository.findByJobId(jobId, pageable);
        System.out.println(applications);

        // Map to DTO manually to ensure Candidate details are included
        return applications.map(app -> {
            ApplicationDto dto = new ApplicationDto();
            dto.setId(app.getId());
            dto.setStatus(app.getStatus().name());
            dto.setAppliedAt(app.getAppliedAt());

            // Map Candidate Details
            if (app.getCandidate() != null) {
                UserDto userDto = new UserDto();
                userDto.setId(app.getCandidate().getId());
                userDto.setName(app.getCandidate().getName());
                userDto.setEmail(app.getCandidate().getEmail());
                // userDto.setMobile(app.getCandidate().getMobile()); // If you have mobile
                dto.setCandidate(userDto);
            }

            return dto;
        });
    }

    @Override
    public void deleteJob(Long jobId, Authentication authentication) {
        String email=authentication.getName();
        User recruiter=userRepository.findByEmail(email).orElseThrow(()->new RuntimeException("User not found"));

        Job job= jobRepository.findById(jobId).orElseThrow(()->new RuntimeException("Job not found"));
        // Check authorization via Company's recruiter, as Job.recruiter might be null
        if (!job.getCompany().getRecruiter().getId().equals(recruiter.getId())) {
            throw new RuntimeException("You are not authorized to delete this job");
        }
        jobRepository.deleteById(jobId);
    }

    @Override
    public void updateStatus(Long applicationId, String status, Authentication authentication) {
        String email = authentication.getName();
        User recruiter = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new RuntimeException("Application not found"));
        // Authorization check: Ensure the job belongs to this recruiter's company
        if (!application.getJob().getCompany().getRecruiter().getId().equals(recruiter.getId())) {
            throw new RuntimeException("Unauthorized");
        }
        try {
            application.setStatus(ApplicationStatus.valueOf(status));
            applicationRepository.save(application);
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Invalid status value");
        }
    }

    @Override
    public void deleteCompany(Long companyId, Authentication authentication) {
        String email = authentication.getName();
        User recruiter = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Company company = companyRepository.findById(companyId)
                .orElseThrow(() -> new RuntimeException("Company not found"));
        if (!company.getRecruiter().getId().equals(recruiter.getId())) {
            throw new RuntimeException("Unauthorized to delete this company");
        }

        companyRepository.delete(company);
    }

    private CompanyDto mapToDto(Company company) {
        CompanyDto dto = new CompanyDto();
        dto.setId(company.getId());
        dto.setName(company.getName());
        dto.setDescription(company.getDescription());
        dto.setLocation(company.getLocation());
        return dto;
    }
}

