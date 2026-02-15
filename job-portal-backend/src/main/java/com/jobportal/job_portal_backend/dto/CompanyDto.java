package com.jobportal.job_portal_backend.dto;

import lombok.Data;

@Data
public class CompanyDto {

    private Long id;
    private String name;
    private String description;
    private String location;
}

