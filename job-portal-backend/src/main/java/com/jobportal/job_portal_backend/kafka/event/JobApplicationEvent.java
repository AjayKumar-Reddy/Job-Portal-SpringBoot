package com.jobportal.job_portal_backend.kafka.event;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class JobApplicationEvent {
    private Long jobId;
    private String jobTitle;
    private String candidateName;
    private String candidateEmail;
    private String recruiterEmail;
    private LocalDateTime appliedAt;
}
