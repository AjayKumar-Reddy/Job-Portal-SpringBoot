package com.jobportal.job_portal_backend.service;

import com.jobportal.job_portal_backend.dto.JobRequest;
import com.jobportal.job_portal_backend.dto.JobResponse;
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

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class JobServiceImpl implements JobService {

    private final JobRepository jobRepository;
    private final CompanyRepository companyRepository;
    private final UserRepository userRepository;
    private final ApplicationRepository applicationRepository;

    @Override
    public JobResponse createJob(JobRequest request, Authentication authentication) {

        String email = authentication.getName();
        User recruiter = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Company company = companyRepository.findById(request.getCompanyId())
                .orElseThrow(() -> new RuntimeException("Company not found"));

        // SECURITY CHECK → recruiter can only post for their own company
        if (!company.getRecruiter().getId().equals(recruiter.getId())) {
            throw new RuntimeException("Unauthorized access");
        }

        Job job = Job.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .location(request.getLocation())
                .salary(request.getSalary())
                .jobType(request.getJobType())
                .createdAt(LocalDateTime.now())
                .company(company)
                .build();

        Job saved = jobRepository.save(job);

        return mapToResponse(saved);
    }

    @Override
    public Page<JobResponse> getAllJobs(Pageable pageable) {
        return jobRepository.findAll(pageable)
                .map(this::mapToResponse);
    }

    @Override
    public Page<JobResponse> search(String keyword, String location, Pageable pageable) {
        return jobRepository.search(keyword, location, pageable)
                .map(this::mapToResponse);
    }

    @Override
    public Page<JobResponse> getRecruiterJobs(Authentication authentication,
                                              Pageable pageable) {

        String email = authentication.getName();
        User recruiter = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return jobRepository.findByRecruiterId(recruiter.getId(), pageable)
                .map(this::mapToResponse);
    }

    @Override
    public JobResponse apply(Long jobId, Authentication authentication) {

        String email = authentication.getName();
        User candidate = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found"));


        if (applicationRepository
                .findByJobIdAndCandidateId(jobId, candidate.getId())
                .isPresent()) {
            throw new RuntimeException("Already applied");
        }

        Application application = Application.builder()
                .job(job)
                .candidate(candidate)
                .status(ApplicationStatus.APPLIED)
                .appliedAt(LocalDateTime.now())
                .build();

        applicationRepository.save(application);

        return mapToResponse(job);
    }

    @Override
    public JobResponse getJobById(Long id) {

        return jobRepository.findById(id)
                .map(this::mapToResponse)
                .orElseThrow(() -> new RuntimeException("Job not found"));
    }


    private JobResponse mapToResponse(Job job) {
        return JobResponse.builder()
                .id(job.getId())
                .title(job.getTitle())
                .description(job.getDescription())
                .location(job.getLocation())
                .salary(job.getSalary())
                .jobType(job.getJobType())
                .companyName(job.getCompany().getName())
                .createdAt(job.getCreatedAt())
                .applicationCount(applicationRepository.countByJobId(job.getId()))
                .build();
    }
}

