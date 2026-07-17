package com.jobportal.job_portal_backend.kafka.consumer;

import com.jobportal.job_portal_backend.entity.Role;
import com.jobportal.job_portal_backend.entity.User;
import com.jobportal.job_portal_backend.kafka.event.JobApplicationEvent;
import com.jobportal.job_portal_backend.kafka.event.NewJobEvent;
import com.jobportal.job_portal_backend.repository.UserRepository;
import com.jobportal.job_portal_backend.service.EmailService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class KafkaConsumerService {

    private final EmailService emailService;
    private final UserRepository userRepository;

    @KafkaListener(topics = "job-applications", groupId = "job-portal-group")
    public void consumeJobApplicationEvent(JobApplicationEvent event) {
        log.info("🔔 [NOTIFICATION SERVICE] KafkaConsumer: Received JobApplicationEvent!");
        log.info("   Candidate '{}' ({}) applied for Job '{}' (ID: {})",
                event.getCandidateName(), event.getCandidateEmail(), event.getJobTitle(), event.getJobId());

        if (event.getRecruiterEmail() == null || event.getRecruiterEmail().isBlank()) {
            log.warn("   Recruiter email is empty, skipping email dispatch.");
            return;
        }

        log.info("   Dispatching email notification to recruiter at: {}", event.getRecruiterEmail());
        String recruiterName = userRepository.findByEmail(event.getRecruiterEmail())
                .map(User::getName)
                .orElse("Recruiter");

        emailService.sendJobApplicationEmail(
                event.getRecruiterEmail(),
                recruiterName,
                event.getCandidateName(),
                event.getCandidateEmail(),
                event.getJobTitle()
        );
    }

    @KafkaListener(topics = "new-jobs", groupId = "job-portal-group")
    public void consumeNewJobEvent(NewJobEvent event) {
        log.info("🔔 [NOTIFICATION SERVICE] KafkaConsumer: Received NewJobEvent!");
        log.info("   New Job Alert: '{}' at '{}' in '{}' with salary ${}",
                event.getJobTitle(), event.getCompanyName(), event.getLocation(), event.getSalary());

        List<User> candidates = userRepository.findByRole(Role.CANDIDATE);
        log.info("   Broadcasting new job notification to {} candidates...", candidates.size());

        for (User candidate : candidates) {
            emailService.sendNewJobBroadcastEmail(
                    candidate.getEmail(),
                    candidate.getName(),
                    event.getJobTitle(),
                    event.getCompanyName(),
                    event.getLocation(),
                    event.getSalary()
            );
        }
    }
}
