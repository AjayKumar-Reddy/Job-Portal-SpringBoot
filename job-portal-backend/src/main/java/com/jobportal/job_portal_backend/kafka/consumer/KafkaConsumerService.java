package com.jobportal.job_portal_backend.kafka.consumer;

import com.jobportal.job_portal_backend.entity.Role;
import com.jobportal.job_portal_backend.entity.User;
import com.jobportal.job_portal_backend.kafka.event.JobApplicationEvent;
import com.jobportal.job_portal_backend.kafka.event.NewJobEvent;
import com.jobportal.job_portal_backend.repository.UserRepository;
import com.jobportal.job_portal_backend.service.EmailService;
import com.jobportal.job_portal_backend.service.NotificationService;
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
    private final NotificationService notificationService;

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
        User recruiter = userRepository.findByEmail(event.getRecruiterEmail()).orElse(null);
        String recruiterName = recruiter != null ? recruiter.getName() : "Recruiter";

        // Send Email
        emailService.sendJobApplicationEmail(
                event.getRecruiterEmail(),
                recruiterName,
                event.getCandidateName(),
                event.getCandidateEmail(),
                event.getJobTitle()
        );

        // Save DB Notification
        if (recruiter != null) {
            String title = "New Job Application: " + event.getJobTitle();
            String msg = "Candidate " + event.getCandidateName() + " (" + event.getCandidateEmail() + ") applied for your job posting: " + event.getJobTitle();
            notificationService.createNotification(recruiter, title, msg);
        }
    }

    @KafkaListener(topics = "new-jobs", groupId = "job-portal-group")
    public void consumeNewJobEvent(NewJobEvent event) {
        log.info("🔔 [NOTIFICATION SERVICE] KafkaConsumer: Received NewJobEvent!");
        log.info("   New Job Alert: '{}' at '{}' in '{}' with salary ${}",
                event.getJobTitle(), event.getCompanyName(), event.getLocation(), event.getSalary());

        List<User> candidates = userRepository.findByRole(Role.CANDIDATE);
        log.info("   Broadcasting new job notification to {} candidates...", candidates.size());

        String title = "New Job Alert: " + event.getJobTitle();
        String msg = "A new job '" + event.getJobTitle() + "' at " + event.getCompanyName() + " (" + event.getLocation() + ") with salary $" + event.getSalary() + " has been posted.";

        for (User candidate : candidates) {
            // Send Email
            emailService.sendNewJobBroadcastEmail(
                    candidate.getEmail(),
                    candidate.getName(),
                    event.getJobTitle(),
                    event.getCompanyName(),
                    event.getLocation(),
                    event.getSalary()
            );

            // Save DB Notification
            try {
                notificationService.createNotification(candidate, title, msg);
            } catch (Exception e) {
                log.error("Failed to create DB notification for candidate: {}", candidate.getEmail(), e);
            }
        }
    }
}
