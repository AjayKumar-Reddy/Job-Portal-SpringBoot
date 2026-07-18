package com.jobportal.job_portal_backend.service;

import com.jobportal.job_portal_backend.dto.CompanyDto;
import com.jobportal.job_portal_backend.dto.UserDto;
import com.jobportal.job_portal_backend.dto.mapper.PortalMapper;
import com.jobportal.job_portal_backend.exception.ResourceNotFoundException;
import com.jobportal.job_portal_backend.repository.CompanyRepository;
import com.jobportal.job_portal_backend.repository.JobRepository;
import com.jobportal.job_portal_backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.CacheEvict;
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

        if (user.getRole() == com.jobportal.job_portal_backend.entity.Role.RECRUITER) {
            log.info("User {} is a recruiter. Cascading deletion of their companies.", user.getEmail());
            java.util.List<com.jobportal.job_portal_backend.entity.Company> companies = companyRepository.findByRecruiter(user);
            companyRepository.deleteAll(companies);
        }
        
        userRepository.delete(user);
        log.info("User {} deleted successfully by admin", id);
    }
}
