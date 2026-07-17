package com.jobportal.job_portal_backend.kafka.consumer;

import com.jobportal.job_portal_backend.kafka.event.JobApplicationEvent;
import com.jobportal.job_portal_backend.kafka.event.NewJobEvent;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

@Slf4j
@Service
public class KafkaConsumerService {

    @KafkaListener(topics = "job-applications", groupId = "job-portal-group")
    public void consumeJobApplicationEvent(JobApplicationEvent event) {
        log.info("🔔 [NOTIFICATION SERVICE] KafkaConsumer: Received JobApplicationEvent!");
        log.info("   Candidate '{}' ({}) applied for Job '{}' (ID: {})",
                event.getCandidateName(), event.getCandidateEmail(), event.getJobTitle(), event.getJobId());
        log.info("   Dispatching email notification to recruiter at: {}", event.getRecruiterEmail());
    }

    @KafkaListener(topics = "new-jobs", groupId = "job-portal-group")
    public void consumeNewJobEvent(NewJobEvent event) {
        log.info("🔔 [NOTIFICATION SERVICE] KafkaConsumer: Received NewJobEvent!");
        log.info("   New Job Alert: '{}' at '{}' in '{}' with salary ${}",
                event.getJobTitle(), event.getCompanyName(), event.getLocation(), event.getSalary());
        log.info("   Broadcasting new job notification to all matching candidates...");
    }
}
