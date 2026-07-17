package com.jobportal.job_portal_backend.service;

import com.jobportal.job_portal_backend.dto.LoginRequest;
import com.jobportal.job_portal_backend.dto.RegisterRequest;
import com.jobportal.job_portal_backend.dto.UserDto;
import org.springframework.security.core.Authentication;

public interface AuthService {
    String register(RegisterRequest request);
    String login(LoginRequest request);
    UserDto updateProfile(UserDto dto, Authentication authentication);
    UserDto getCurrentUser(Authentication authentication);
    void logout(String token);
}
