package com.jobportal.job_portal_backend.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class RegisterRequest {

    private String name;
    private String email;
    private String password;
    private String role;  // ADMIN / RECRUITER / CANDIDATE
}
