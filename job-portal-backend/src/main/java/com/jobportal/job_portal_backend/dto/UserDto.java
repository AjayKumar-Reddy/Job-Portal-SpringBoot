package com.jobportal.job_portal_backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UserDto {

    private Long id;

    @NotBlank(message = "Name is required")
    private String name;

    @NotBlank(message = "Email is required")
    @Email(message = "Email must be a valid email address")
    private String email;

    private String role;  // ADMIN / RECRUITER / CANDIDATE
    private Long mobile;
    private String location;
    private String bio;
    private String resumeUrl;
    private String skills;
    private boolean profileVerified;
}
