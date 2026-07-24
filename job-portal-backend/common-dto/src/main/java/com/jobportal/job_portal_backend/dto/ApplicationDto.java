package com.jobportal.job_portal_backend.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class ApplicationDto {
    private Long id;
    private String status;
    private LocalDateTime appliedAt;
    private JobResponse job; // Using JobResponse to avoid recursion
    private UserDto candidate;
    private String resumeUrl;
}
