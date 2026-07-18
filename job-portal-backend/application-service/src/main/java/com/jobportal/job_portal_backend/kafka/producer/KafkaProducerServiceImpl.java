package com.jobportal.job_portal_backend.kafka.producer;

import com.jobportal.job_portal_backend.kafka.event.JobApplicationEvent;
import com.jobportal.job_portal_backend.kafka.event.NewJobEvent;
import com.jobportal.job_portal_backend.kafka.event.ApplicationStatusEvent;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class KafkaProducerServiceImpl implements KafkaProducerService {

    private final KafkaTemplate<String, Object> kafkaTemplate;

    @Override
    public void sendJobApplicationEvent(JobApplicationEvent event) {
        log.info("KafkaProducer: Publishing JobApplicationEvent to 'job-applications' for: {}", event.getCandidateEmail());
        try {
            kafkaTemplate.send("job-applications", String.valueOf(event.getJobId()), event);
        } catch (Exception e) {
            log.error("Failed to send JobApplicationEvent to Kafka", e);
        }
    }

    @Override
    public void sendNewJobEvent(NewJobEvent event) {
        log.info("KafkaProducer: Publishing NewJobEvent to 'new-jobs' for: {}", event.getJobTitle());
        try {
            kafkaTemplate.send("new-jobs", String.valueOf(event.getJobId()), event);
        } catch (Exception e) {
            log.error("Failed to send NewJobEvent to Kafka", e);
        }
    }

    @Override
    public void sendApplicationStatusEvent(ApplicationStatusEvent event) {
        log.info("KafkaProducer: Publishing ApplicationStatusEvent to 'application-status-updates' for candidate: {}", event.getCandidateEmail());
        try {
            kafkaTemplate.send("application-status-updates", String.valueOf(event.getApplicationId()), event);
        } catch (Exception e) {
            log.error("Failed to send ApplicationStatusEvent to Kafka", e);
        }
    }
}
