package com.jobportal.job_portal_backend.config;

import org.apache.kafka.clients.admin.NewTopic;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.config.TopicBuilder;

@Configuration
public class KafkaTopicConfig {

    @Bean
    public NewTopic jobApplicationsTopic() {
        return TopicBuilder.name("job-applications")
                .partitions(1)
                .replicas(1)
                .build();
    }

    @Bean
    public NewTopic newJobsTopic() {
        return TopicBuilder.name("new-jobs")
                .partitions(1)
                .replicas(1)
                .build();
    }

    @Bean
    public NewTopic applicationStatusUpdatesTopic() {
        return TopicBuilder.name("application-status-updates")
                .partitions(1)
                .replicas(1)
                .build();
    }
}
