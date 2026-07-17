package com.jobportal.job_portal_backend.service;

import com.jobportal.job_portal_backend.entity.Application;
import com.jobportal.job_portal_backend.entity.ApplicationStatus;
import com.jobportal.job_portal_backend.entity.Job;
import com.jobportal.job_portal_backend.entity.User;
import com.jobportal.job_portal_backend.exception.BadRequestException;
import com.jobportal.job_portal_backend.exception.ResourceNotFoundException;
import com.jobportal.job_portal_backend.repository.ApplicationRepository;
import com.jobportal.job_portal_backend.repository.JobRepository;
import com.jobportal.job_portal_backend.repository.UserRepository;
import com.jobportal.job_portal_backend.kafka.event.JobApplicationEvent;
import com.jobportal.job_portal_backend.kafka.producer.KafkaProducerService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Slf4j
@Service
@RequiredArgsConstructor
public class ApplicationServiceImpl implements ApplicationService {

    private final ApplicationRepository applicationRepository;
    private final JobRepository jobRepository;
    private final UserRepository userRepository;
    private final KafkaProducerService kafkaProducerService;

    @Override
    @Transactional
    public String applyForJob(Long jobId, String email) {
        log.info("Candidate {} applying for job id {}", email, jobId);
        User candidate = userRepository.findByEmail(email)
                .orElseThrow(() -> {
                    log.warn("Apply failed: User {} not found", email);
                    return new ResourceNotFoundException("User not found");
                });

        if (candidate.getResumeUrl() == null || candidate.getResumeUrl().isEmpty()) {
            log.warn("Apply failed: Candidate {} does not have a resume uploaded", email);
            throw new BadRequestException("Your profile must be verified (resume uploaded) to apply for jobs.");
        }

        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> {
                    log.warn("Apply failed: Job id {} not found", jobId);
                    return new ResourceNotFoundException("Job not found");
                });

        if (applicationRepository.existsByJobIdAndCandidateId(jobId, candidate.getId())) {
            log.warn("Apply failed: Candidate {} has already applied for job id {}", email, jobId);
            throw new BadRequestException("Already applied for this job");
        }

        Application application = new Application();
        application.setJob(job);
        application.setCandidate(candidate);
        application.setStatus(ApplicationStatus.APPLIED);
        application.setAppliedAt(LocalDateTime.now());

        Application savedApp = applicationRepository.save(application);
        log.info("Candidate {} successfully applied for job id {}", email, jobId);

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

        return "Applied successfully";
    }
}
