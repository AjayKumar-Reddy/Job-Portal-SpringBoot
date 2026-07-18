package com.jobportal.job_portal_backend.service;

import com.jobportal.job_portal_backend.dto.ApplicationDto;
import com.jobportal.job_portal_backend.dto.CompanyDto;
import com.jobportal.job_portal_backend.entity.Application;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;

import java.util.List;

public interface RecruiterService {

    CompanyDto createCompany(CompanyDto dto, Authentication authentication);

    List<CompanyDto> getMyCompanies(Authentication authentication);

    Page<ApplicationDto> getApplicationByJobId(Long jobId, Pageable pageable);

    void deleteJob(Long jobId, Authentication authentication);

    void updateStatus(Long applicationId, String status, Authentication authentication);

    void deleteCompany(Long companyId, Authentication authentication);

    org.springframework.core.io.Resource downloadApplicationResume(Long applicationId, Authentication authentication);
}
