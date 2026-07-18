package com.jobportal.job_portal_backend.kafka.event;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ApplicationStatusEvent {
    private Long applicationId;
    private String candidateEmail;
    private String candidateName;
    private String jobTitle;
    private String status;
    private String companyName;
}
