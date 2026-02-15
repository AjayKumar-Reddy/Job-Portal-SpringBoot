package com.jobportal.job_portal_backend.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UserDto {

    private Long id;
    private String name;
    private String email;
    private String role;  // ADMIN / RECRUITER / CANDIDATE
    private Integer mobile;
    private String location;
    private String bio;
}
