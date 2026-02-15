package com.jobportal.job_portal_backend.service;

import com.jobportal.job_portal_backend.dto.ApplicationDto;
import com.jobportal.job_portal_backend.dto.JobResponse;
import com.jobportal.job_portal_backend.dto.UserDto;
import com.jobportal.job_portal_backend.entity.Application;
import com.jobportal.job_portal_backend.entity.User;
import com.jobportal.job_portal_backend.repository.ApplicationRepository;
import com.jobportal.job_portal_backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.Setter;
import org.jspecify.annotations.Nullable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class CandidateService {

    private final ApplicationRepository applicationRepository;
    private final UserRepository userRepository;


    public Page<ApplicationDto> findCandidateById(Authentication authentication, Pageable pageable) {
        String email = authentication.getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Page<Application> applications = applicationRepository.findByCandidateId(user.getId(), pageable);

        // This mapping part is MISSING in your code:
        return applications.map(app -> {
            ApplicationDto dto = new ApplicationDto();
            dto.setId(app.getId());
            dto.setStatus(app.getStatus().name());
            dto.setAppliedAt(app.getAppliedAt());

            if (app.getJob() != null) {
                JobResponse jobDto = JobResponse.builder()
                        .id(app.getJob().getId())
                        .title(app.getJob().getTitle())
                        .description(app.getJob().getDescription())
                        .location(app.getJob().getLocation())
                        .salary(app.getJob().getSalary())
                        .jobType(app.getJob().getJobType())
                        .companyName(app.getJob().getCompany() != null ? app.getJob().getCompany().getName() : "Unknown")
                        .createdAt(app.getJob().getCreatedAt())
                        .build();
                dto.setJob(jobDto);
            }
            return dto;
        });
    }
}
