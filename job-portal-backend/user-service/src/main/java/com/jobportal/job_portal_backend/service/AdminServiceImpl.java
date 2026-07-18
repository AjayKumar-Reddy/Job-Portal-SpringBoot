package com.jobportal.job_portal_backend.service;

import com.jobportal.job_portal_backend.dto.CompanyDto;
import com.jobportal.job_portal_backend.dto.UserDto;
import com.jobportal.job_portal_backend.dto.mapper.PortalMapper;
import com.jobportal.job_portal_backend.exception.ResourceNotFoundException;
import com.jobportal.job_portal_backend.repository.CompanyRepository;
import com.jobportal.job_portal_backend.repository.JobRepository;
import com.jobportal.job_portal_backend.repository.UserRepository;
import com.jobportal.job_portal_backend.repository.NotificationRepository;
import com.jobportal.job_portal_backend.repository.ApplicationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class AdminServiceImpl implements AdminService {

    private final UserRepository userRepository;
    private final JobRepository jobRepository;
    private final CompanyRepository companyRepository;
    private final NotificationRepository notificationRepository;
    private final ApplicationRepository applicationRepository;
    private final PortalMapper portalMapper;

    @Override
    @Transactional
    @CacheEvict(value = "jobs", allEntries = true)
    public void deleteJobById(Long id) {
        log.info("Admin deleting job with id: {}", id);
        if (!jobRepository.existsById(id)) {
            log.warn("Admin delete job failed: Job not found with id: {}", id);
            throw new ResourceNotFoundException("Job not found");
        }
        jobRepository.deleteById(id);
        log.info("Admin deleted job successfully: {}", id);
    }

    @Override
    @Transactional
    public void deleteCompanyById(Long id) {
        log.info("Admin deleting company with id: {}", id);
        if (!companyRepository.existsById(id)) {
            log.warn("Admin delete company failed: Company not found with id: {}", id);
            throw new ResourceNotFoundException("Company not found");
        }
        companyRepository.deleteById(id);
        log.info("Admin deleted company successfully: {}", id);
    }

    @Override
    public List<CompanyDto> getAllCompanies() {
        log.info("Admin fetching all companies");
        return companyRepository.findAll().stream()
                .map(portalMapper::toCompanyDto)
                .toList();
    }

    @Override
    public List<UserDto> getAllUsers() {
        log.info("Admin fetching all users");
        return userRepository.findAll().stream()
                .map(portalMapper::toUserDto)
                .toList();
    }

    @Override
    @Transactional
    public void deleteUserById(Long id) {
        log.info("Admin deleting user with id: {}", id);
        com.jobportal.job_portal_backend.entity.User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        // 1. Delete all notifications sent to this user
        java.util.List<com.jobportal.job_portal_backend.entity.Notification> notifications = 
                notificationRepository.findByRecipientIdOrderByCreatedAtDesc(id);
        notificationRepository.deleteAll(notifications);

        // 2. Cascade delete based on user role
        if (user.getRole() == com.jobportal.job_portal_backend.entity.Role.CANDIDATE) {
            log.info("User {} is a candidate. Deleting job applications.", user.getEmail());
            org.springframework.data.domain.Page<com.jobportal.job_portal_backend.entity.Application> apps = 
                    applicationRepository.findByCandidateId(id, PageRequest.of(0, Integer.MAX_VALUE));
            applicationRepository.deleteAll(apps.getContent());

        } else if (user.getRole() == com.jobportal.job_portal_backend.entity.Role.RECRUITER) {
            log.info("User {} is a recruiter. Deleting their jobs, applications, and companies.", user.getEmail());
            
            // Fetch all jobs of this recruiter
            org.springframework.data.domain.Page<com.jobportal.job_portal_backend.entity.Job> jobs = 
                    jobRepository.findByRecruiterId(id, PageRequest.of(0, Integer.MAX_VALUE));
            
            for (com.jobportal.job_portal_backend.entity.Job job : jobs.getContent()) {
                // Delete all applications submitted to this job
                org.springframework.data.domain.Page<com.jobportal.job_portal_backend.entity.Application> jobApps = 
                        applicationRepository.findByJobId(job.getId(), PageRequest.of(0, Integer.MAX_VALUE));
                applicationRepository.deleteAll(jobApps.getContent());
            }
            
            // Delete all jobs
            jobRepository.deleteAll(jobs.getContent());

            // Delete all companies owned by this recruiter
            java.util.List<com.jobportal.job_portal_backend.entity.Company> companies = 
                    companyRepository.findByRecruiter(user);
            companyRepository.deleteAll(companies);
        }

        // 3. Finally, delete the user
        userRepository.delete(user);
        log.info("User {} deleted successfully by admin", id);
    }
}
