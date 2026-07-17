package com.jobportal.job_portal_backend.kafka.producer;

import com.jobportal.job_portal_backend.kafka.event.JobApplicationEvent;
import com.jobportal.job_portal_backend.kafka.event.NewJobEvent;

public interface KafkaProducerService {
    void sendJobApplicationEvent(JobApplicationEvent event);
    void sendNewJobEvent(NewJobEvent event);
}
