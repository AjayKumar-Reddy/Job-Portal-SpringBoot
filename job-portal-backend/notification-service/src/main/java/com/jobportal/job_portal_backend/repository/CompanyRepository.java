package com.jobportal.job_portal_backend.repository;

import com.jobportal.job_portal_backend.entity.Company;
import com.jobportal.job_portal_backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CompanyRepository extends JpaRepository<Company, Long> {

    List<Company> findByRecruiter(User recruiter);
}

