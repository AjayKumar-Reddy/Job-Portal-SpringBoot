package com.jobportal.job_portal_backend.kafka.consumer;

import com.jobportal.job_portal_backend.entity.Role;
import com.jobportal.job_portal_backend.entity.User;
import com.jobportal.job_portal_backend.kafka.event.JobApplicationEvent;
import com.jobportal.job_portal_backend.kafka.event.NewJobEvent;
import com.jobportal.job_portal_backend.kafka.event.ApplicationStatusEvent;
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
        log.info("🔔 KafkaConsumer: Received JobApplicationEvent!");
        if (event.getRecruiterEmail() == null || event.getRecruiterEmail().isBlank()) {
            return;
        }

        User recruiter = userRepository.findByEmail(event.getRecruiterEmail()).orElse(null);
        String recruiterName = recruiter != null ? recruiter.getName() : "Recruiter";

        emailService.sendJobApplicationEmail(
                event.getRecruiterEmail(),
                recruiterName,
                event.getCandidateName(),
                event.getCandidateEmail(),
                event.getJobTitle()
        );

        if (recruiter != null) {
            String title = "New Job Application: " + event.getJobTitle();
            String msg = "Candidate " + event.getCandidateName() + " (" + event.getCandidateEmail() + ") applied for: " + event.getJobTitle();
            notificationService.createNotification(recruiter, title, msg);
        }
    }

    @KafkaListener(topics = "new-jobs", groupId = "job-portal-group")
    public void consumeNewJobEvent(NewJobEvent event) {
        log.info("🔔 KafkaConsumer: Received NewJobEvent!");
        List<User> candidates = userRepository.findByRole(Role.CANDIDATE);
        String title = "New Job Alert: " + event.getJobTitle();
        String msg = "A new job '" + event.getJobTitle() + "' at " + event.getCompanyName() + " (" + event.getLocation() + ") has been posted.";

        for (User candidate : candidates) {
            emailService.sendNewJobBroadcastEmail(
                    candidate.getEmail(),
                    candidate.getName(),
                    event.getJobTitle(),
                    event.getCompanyName(),
                    event.getLocation(),
                    event.getSalary()
            );

            try {
                notificationService.createNotification(candidate, title, msg);
            } catch (Exception e) {
                log.error("Failed to create DB notification for candidate: {}", candidate.getEmail(), e);
            }
        }
    }

    @KafkaListener(topics = "application-status-updates", groupId = "job-portal-group")
    public void consumeApplicationStatusEvent(ApplicationStatusEvent event) {
        log.info("🔔 KafkaConsumer: Received ApplicationStatusEvent for candidate: {}", event.getCandidateEmail());
        
        // Send Email
        emailService.sendApplicationStatusEmail(
                event.getCandidateEmail(),
                event.getCandidateName(),
                event.getJobTitle(),
                event.getStatus(),
                event.getCompanyName()
        );

        // Save DB Notification
        User candidate = userRepository.findByEmail(event.getCandidateEmail()).orElse(null);
        if (candidate != null) {
            String statusText = event.getStatus().equalsIgnoreCase("SHORTLISTED") ? "Shortlisted" : "Rejected";
            String title = "Application Status Update: " + statusText;
            String msg = "Your application for the position '" + event.getJobTitle() + "' at " + event.getCompanyName() + " has been " + statusText.toLowerCase() + ".";
            notificationService.createNotification(candidate, title, msg);
        }
    }
}
