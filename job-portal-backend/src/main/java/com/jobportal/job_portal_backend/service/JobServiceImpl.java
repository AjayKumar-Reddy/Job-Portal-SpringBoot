package com.jobportal.job_portal_backend.service;

import com.jobportal.job_portal_backend.dto.JobRequest;
import com.jobportal.job_portal_backend.dto.JobResponse;
import com.jobportal.job_portal_backend.dto.mapper.PortalMapper;
import com.jobportal.job_portal_backend.entity.*;
import com.jobportal.job_portal_backend.exception.BadRequestException;
import com.jobportal.job_portal_backend.exception.ForbiddenException;
import com.jobportal.job_portal_backend.exception.ResourceNotFoundException;
import com.jobportal.job_portal_backend.repository.ApplicationRepository;
import com.jobportal.job_portal_backend.repository.CompanyRepository;
import com.jobportal.job_portal_backend.repository.JobRepository;
import com.jobportal.job_portal_backend.repository.UserRepository;
import com.jobportal.job_portal_backend.kafka.event.JobApplicationEvent;
import com.jobportal.job_portal_backend.kafka.event.NewJobEvent;
import com.jobportal.job_portal_backend.kafka.producer.KafkaProducerService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Slf4j
@Service
@RequiredArgsConstructor
public class JobServiceImpl implements JobService {

    private final JobRepository jobRepository;
    private final CompanyRepository companyRepository;
    private final UserRepository userRepository;
    private final ApplicationRepository applicationRepository;
    private final PortalMapper portalMapper;
    private final KafkaProducerService kafkaProducerService;

    @Override
    @Transactional
    @CacheEvict(value = "jobs", allEntries = true)
    public JobResponse createJob(JobRequest request, Authentication authentication) {
        String email = authentication.getName();
        log.info("Recruiter {} creating new job posting: {}", email, request.getTitle());
        User recruiter = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Company company = companyRepository.findById(request.getCompanyId())
                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));

        // SECURITY CHECK → recruiter can only post for their own company
        if (!company.getRecruiter().getId().equals(recruiter.getId())) {
            log.warn("Unauthorized job creation attempt by {} for company id {}", email, request.getCompanyId());
            throw new ForbiddenException("Unauthorized access to company");
        }

        Job job = Job.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .location(request.getLocation())
                .salary(request.getSalary())
                .jobType(request.getJobType())
                .requiredSkills(request.getRequiredSkills())
                .createdAt(LocalDateTime.now())
                .company(company)
                .build();

        Job saved = jobRepository.save(job);
        log.info("Job successfully created with id: {}", saved.getId());

        // Publish event to Kafka topic 'new-jobs'
        try {
            NewJobEvent event = NewJobEvent.builder()
                    .jobId(saved.getId())
                    .jobTitle(saved.getTitle())
                    .companyName(company.getName())
                    .location(saved.getLocation())
                    .salary(saved.getSalary())
                    .postedAt(saved.getCreatedAt())
                    .build();
            kafkaProducerService.sendNewJobEvent(event);
        } catch (Exception e) {
            log.error("Failed to publish NewJobEvent to Kafka on job creation", e);
        }

        return portalMapper.toJobResponse(saved);
    }

    @Override
    @Cacheable(value = "jobs", key = "#pageable.pageNumber + '_' + #pageable.pageSize")
    public Page<JobResponse> getAllJobs(Pageable pageable) {
        log.info("Fetching all jobs with pagination");
        return jobRepository.findAll(pageable)
                .map(portalMapper::toJobResponse);
    }

    @Override
    public Page<JobResponse> search(String keyword, String location, Pageable pageable) {
        log.info("Searching jobs with keyword: '{}', location: '{}'", keyword, location);
        return jobRepository.search(keyword, location, pageable)
                .map(portalMapper::toJobResponse);
    }

    @Override
    public Page<JobResponse> getRecruiterJobs(Authentication authentication, Pageable pageable) {
        String email = authentication.getName();
        log.info("Fetching jobs posted by recruiter: {}", email);
        User recruiter = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        return jobRepository.findByRecruiterId(recruiter.getId(), pageable)
                .map(portalMapper::toJobResponse);
    }

    @Override
    @Transactional
    @CacheEvict(value = "jobs", allEntries = true)
    public JobResponse apply(Long jobId, Authentication authentication) {
        String email = authentication.getName();
        log.info("Candidate {} applying for job id {}", email, jobId);
        User candidate = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (candidate.getResumeUrl() == null || candidate.getResumeUrl().isEmpty()) {
            log.warn("Apply failed: Candidate {} does not have a resume uploaded", email);
            throw new BadRequestException("Your profile must be verified (resume uploaded) to apply for jobs.");
        }

        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found"));

        if (applicationRepository.findByJobIdAndCandidateId(jobId, candidate.getId()).isPresent()) {
            log.warn("Candidate {} has already applied for job {}", email, jobId);
            throw new BadRequestException("Already applied");
        }

        Application application = Application.builder()
                .job(job)
                .candidate(candidate)
                .status(ApplicationStatus.APPLIED)
                .appliedAt(LocalDateTime.now())
                .build();

        Application savedApp = applicationRepository.save(application);
        log.info("Candidate {} successfully applied for job {}", email, jobId);

        // Publish event to Kafka topic 'job-applications'
        try {
            String recruiterEmail = null;
            if (job.getCompany() != null && job.getCompany().getRecruiter() != null) {
                recruiterEmail = job.getCompany().getRecruiter().getEmail();
            }
            JobApplicationEvent event = JobApplicationEvent.builder()
                    .jobId(job.getId())
                    .jobTitle(job.getTitle())
                    .candidateName(candidate.getName())
                    .candidateEmail(candidate.getEmail())
                    .recruiterEmail(recruiterEmail)
                    .appliedAt(savedApp.getAppliedAt())
                    .build();
            kafkaProducerService.sendJobApplicationEvent(event);
        } catch (Exception e) {
            log.error("Failed to publish JobApplicationEvent to Kafka on job application", e);
        }

        return portalMapper.toJobResponse(job);
    }

    @Override
    public JobResponse getJobById(Long id) {
        log.info("Fetching job with id: {}", id);
        return jobRepository.findById(id)
                .map(portalMapper::toJobResponse)
                .orElseThrow(() -> {
                    log.warn("Job not found with id: {}", id);
                    return new ResourceNotFoundException("Job not found");
                });
    }
}
