package com.jobportal.job_portal_backend.service;

import com.jobportal.job_portal_backend.dto.LoginRequest;
import com.jobportal.job_portal_backend.dto.RegisterRequest;
import com.jobportal.job_portal_backend.dto.UserDto;
import com.jobportal.job_portal_backend.dto.mapper.PortalMapper;
import com.jobportal.job_portal_backend.entity.Role;
import com.jobportal.job_portal_backend.entity.User;
import com.jobportal.job_portal_backend.exception.BadRequestException;
import com.jobportal.job_portal_backend.exception.ResourceNotFoundException;
import com.jobportal.job_portal_backend.repository.UserRepository;
import com.jobportal.job_portal_backend.security.JwtService;
import com.jobportal.job_portal_backend.security.TokenBlacklistService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtUtil;
    private final PortalMapper portalMapper;
    private final TokenBlacklistService tokenBlacklistService;

    @Override
    @Transactional
    public String register(RegisterRequest request) {
        log.info("Registering user with email: {}", request.getEmail());
        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            log.warn("Registration failed: Email {} already exists", request.getEmail());
            throw new BadRequestException("Email already exists");
        }

        User user = new User();
        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        try {
            user.setRole(Role.valueOf(request.getRole().toUpperCase()));
        } catch (IllegalArgumentException | NullPointerException e) {
            log.warn("Invalid role provided: {}", request.getRole());
            throw new BadRequestException("Invalid role provided. Role must be Candidate, Recruiter, or Admin.");
        }
        user.setCreatedAt(LocalDateTime.now());

        userRepository.save(user);
        log.info("User registered successfully: {}", request.getEmail());
        return "User Registered Successfully";
    }

    @Override
    public String login(LoginRequest request) {
        log.info("Logging in user: {}", request.getEmail());
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> {
                    log.warn("Login failed: User not found with email: {}", request.getEmail());
                    return new ResourceNotFoundException("User not found");
                });

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            log.warn("Login failed: Invalid credentials for email: {}", request.getEmail());
            throw new BadRequestException("Invalid credentials");
        }

        return jwtUtil.generateToken(user.getEmail(), user.getRole().name());
    }

    @Override
    @Transactional
    public UserDto updateProfile(UserDto dto, Authentication authentication) {
        String email = authentication.getName();
        log.info("Updating profile for user: {}", email);
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (dto.getName() != null) user.setName(dto.getName());
        if (dto.getMobile() != null) user.setMobile(dto.getMobile());
        if (dto.getLocation() != null) user.setLocation(dto.getLocation());
        if (dto.getBio() != null) user.setBio(dto.getBio());
        if (dto.getSkills() != null) user.setSkills(dto.getSkills());

        User updatedUser = userRepository.save(user);
        log.info("Profile updated successfully for user: {}", email);
        return portalMapper.toUserDto(updatedUser);
    }

    @Override
    public UserDto getCurrentUser(Authentication authentication) {
        String email = authentication.getName();
        log.info("Getting current user details for: {}", email);
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        return portalMapper.toUserDto(user);
    }

    @Override
    public void logout(String token) {
        log.info("Logging out user and blacklisting token");
        long remainingExpiryMs = jwtUtil.getRemainingExpiryMs(token);
        tokenBlacklistService.blacklistToken(token, remainingExpiryMs);
        log.info("Token successfully blacklisted for logout");
    }
}
