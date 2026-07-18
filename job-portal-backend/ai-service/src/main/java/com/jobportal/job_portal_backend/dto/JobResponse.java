package com.jobportal.job_portal_backend.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

import java.io.Serializable;

@Data
@Builder
public class JobResponse implements Serializable {
    private static final long serialVersionUID = 1L;

    private Long id;
    private String title;
    private String description;
    private String location;
    private Double salary;
    private String jobType;
    private String companyName;
    private String requiredSkills;
    private LocalDateTime createdAt;
    private Long applicationCount;
}

