package com.jobportal.job_portal_backend.service;

import com.jobportal.job_portal_backend.entity.Application;
import com.jobportal.job_portal_backend.entity.ApplicationStatus;
import com.jobportal.job_portal_backend.entity.Job;
import com.jobportal.job_portal_backend.entity.User;
import com.jobportal.job_portal_backend.repository.ApplicationRepository;
import com.jobportal.job_portal_backend.repository.JobRepository;
import com.jobportal.job_portal_backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class ApplicationService {

    private final ApplicationRepository applicationRepository;
    private final JobRepository jobRepository;
    private final UserRepository userRepository;

    public String applyForJob(Long jobId, String email) {

        User candidate = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found"));

        if (applicationRepository
                .existsByJobIdAndCandidateId(jobId, candidate.getId())) {
            throw new RuntimeException("Already applied for this job");
        }

        Application application = new Application();
        application.setJob(job);
        application.setCandidate(candidate);
        application.setStatus(ApplicationStatus.APPLIED);
        application.setAppliedAt(LocalDateTime.now());

        applicationRepository.save(application);

        return "Applied successfully";
    }

//    public Page<Application> getCandidateApplications(String email, Pageable pageable) {
//
//        User candidate = userRepository.findByEmail(email)
//                .orElseThrow(() -> new RuntimeException("User not found"));
//
//        return applicationRepository.findByCandidateId(candidate.getId(),pageable);
//    }
}
