package com.jobportal.job_portal_backend.kafka.producer;

import com.jobportal.job_portal_backend.kafka.event.JobApplicationEvent;
import com.jobportal.job_portal_backend.kafka.event.NewJobEvent;
import com.jobportal.job_portal_backend.kafka.event.ApplicationStatusEvent;

public interface KafkaProducerService {
    void sendJobApplicationEvent(JobApplicationEvent event);
    void sendNewJobEvent(NewJobEvent event);
    void sendApplicationStatusEvent(ApplicationStatusEvent event);
}
