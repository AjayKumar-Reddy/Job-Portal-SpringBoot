package com.jobportal.job_portal_backend.service;

import com.jobportal.job_portal_backend.dto.CompanyDto;
import com.jobportal.job_portal_backend.dto.UserDto;
import java.util.List;

public interface AdminService {
    void deleteJobById(Long id);
    void deleteCompanyById(Long id);
    List<CompanyDto> getAllCompanies();
    List<UserDto> getAllUsers();
    void deleteUserById(Long id);
}
