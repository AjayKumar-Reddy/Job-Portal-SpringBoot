package com.jobportal.job_portal_backend.dto.mapper;

import com.jobportal.job_portal_backend.dto.*;
import com.jobportal.job_portal_backend.entity.Application;
import com.jobportal.job_portal_backend.entity.Company;
import com.jobportal.job_portal_backend.entity.Job;
import com.jobportal.job_portal_backend.entity.User;
import com.jobportal.job_portal_backend.repository.ApplicationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class PortalMapper {

    private final ApplicationRepository applicationRepository;

    public UserDto toUserDto(User user) {
        if (user == null) {
            return null;
        }
        UserDto dto = new UserDto();
        dto.setId(user.getId());
        dto.setName(user.getName());
        dto.setEmail(user.getEmail());
        dto.setRole(user.getRole() != null ? user.getRole().name() : null);
        dto.setMobile(user.getMobile());
        dto.setLocation(user.getLocation());
        dto.setBio(user.getBio());
        dto.setResumeUrl(user.getResumeUrl());
        dto.setSkills(user.getSkills());
        dto.setProfileVerified(user.getResumeUrl() != null && !user.getResumeUrl().isEmpty());
        return dto;
    }

    public CompanyDto toCompanyDto(Company company) {
        if (company == null) {
            return null;
        }
        CompanyDto dto = new CompanyDto();
        dto.setId(company.getId());
        dto.setName(company.getName());
        dto.setDescription(company.getDescription());
        dto.setLocation(company.getLocation());
        return dto;
    }

    public JobResponse toJobResponse(Job job) {
        if (job == null) {
            return null;
        }
        long appCount = applicationRepository.countByJobId(job.getId());
        return JobResponse.builder()
                .id(job.getId())
                .title(job.getTitle())
                .description(job.getDescription())
                .location(job.getLocation())
                .salary(job.getSalary())
                .jobType(job.getJobType())
                .companyName(job.getCompany() != null ? job.getCompany().getName() : null)
                .requiredSkills(job.getRequiredSkills())
                .createdAt(job.getCreatedAt())
                .applicationCount(appCount)
                .build();
    }

    public ApplicationDto toApplicationDto(Application app) {
        if (app == null) {
            return null;
        }
        ApplicationDto dto = new ApplicationDto();
        dto.setId(app.getId());
        dto.setStatus(app.getStatus() != null ? app.getStatus().name() : null);
        dto.setAppliedAt(app.getAppliedAt());
        dto.setJob(toJobResponse(app.getJob()));
        dto.setCandidate(toUserDto(app.getCandidate()));
        return dto;
    }

    public NotificationResponse toNotificationResponse(com.jobportal.job_portal_backend.entity.Notification notification) {
        if (notification == null) {
            return null;
        }
        return NotificationResponse.builder()
                .id(notification.getId())
                .title(notification.getTitle())
                .message(notification.getMessage())
                .read(notification.isRead())
                .createdAt(notification.getCreatedAt())
                .build();
    }
}
