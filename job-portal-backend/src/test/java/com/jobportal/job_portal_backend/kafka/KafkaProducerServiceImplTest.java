package com.jobportal.job_portal_backend.kafka;

import com.jobportal.job_portal_backend.kafka.event.JobApplicationEvent;
import com.jobportal.job_portal_backend.kafka.event.NewJobEvent;
import com.jobportal.job_portal_backend.kafka.producer.KafkaProducerServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.kafka.core.KafkaTemplate;

import java.time.LocalDateTime;

import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class KafkaProducerServiceImplTest {

    @Mock
    private KafkaTemplate<String, Object> kafkaTemplate;

    private KafkaProducerServiceImpl kafkaProducerService;

    @BeforeEach
    void setUp() {
        kafkaProducerService = new KafkaProducerServiceImpl(kafkaTemplate);
    }

    @Test
    void testSendJobApplicationEvent() {
        JobApplicationEvent event = JobApplicationEvent.builder()
                .jobId(1L)
                .jobTitle("Software Engineer")
                .candidateName("John Doe")
                .candidateEmail("john@example.com")
                .recruiterEmail("recruiter@example.com")
                .appliedAt(LocalDateTime.now())
                .build();

        kafkaProducerService.sendJobApplicationEvent(event);

        verify(kafkaTemplate, times(1)).send(
                eq("job-applications"),
                eq("1"),
                eq(event)
        );
    }

    @Test
    void testSendNewJobEvent() {
        NewJobEvent event = NewJobEvent.builder()
                .jobId(2L)
                .jobTitle("Product Manager")
                .companyName("TechCorp")
                .location("New York")
                .salary(120000.0)
                .postedAt(LocalDateTime.now())
                .build();

        kafkaProducerService.sendNewJobEvent(event);

        verify(kafkaTemplate, times(1)).send(
                eq("new-jobs"),
                eq("2"),
                eq(event)
        );
    }
}
