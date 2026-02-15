package com.jobportal.job_portal_backend.dto;

import lombok.Data;

@Data
public class JobRequest {

    private String title;
    private String description;
    private String location;
    private Double salary;
    private String jobType;
    private Long companyId;
}

