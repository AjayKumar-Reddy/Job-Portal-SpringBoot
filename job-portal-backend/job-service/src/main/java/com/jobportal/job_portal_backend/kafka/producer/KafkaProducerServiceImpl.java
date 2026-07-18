package com.jobportal.job_portal_backend.kafka.producer;

import com.jobportal.job_portal_backend.kafka.event.JobApplicationEvent;
import com.jobportal.job_portal_backend.kafka.event.NewJobEvent;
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
        log.info("KafkaProducer: Publishing JobApplicationEvent to 'job-applications' topic for candidate: {}", event.getCandidateEmail());
        try {
            kafkaTemplate.send("job-applications", String.valueOf(event.getJobId()), event);
        } catch (Exception e) {
            log.error("Failed to send JobApplicationEvent to Kafka", e);
        }
    }

    @Override
    public void sendNewJobEvent(NewJobEvent event) {
        log.info("KafkaProducer: Publishing NewJobEvent to 'new-jobs' topic for job: {}", event.getJobTitle());
        try {
            kafkaTemplate.send("new-jobs", String.valueOf(event.getJobId()), event);
        } catch (Exception e) {
            log.error("Failed to send NewJobEvent to Kafka", e);
        }
    }
}
