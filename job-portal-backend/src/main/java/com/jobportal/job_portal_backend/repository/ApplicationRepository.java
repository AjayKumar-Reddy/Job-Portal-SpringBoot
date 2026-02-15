package com.jobportal.job_portal_backend.repository;

import com.jobportal.job_portal_backend.dto.ApplicationDto;
import com.jobportal.job_portal_backend.entity.Application;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ApplicationRepository extends JpaRepository<Application, Long> {
    Optional<ApplicationDto> findByJobIdAndCandidateId(Long jobId, Long candidateId);
    Page<Application> findByCandidateId(Long candidateId, Pageable pageable);
    long countByJobId(Long jobId);
    Page<Application> findByJobId(Long jobId, Pageable pageable);

    boolean existsByJobIdAndCandidateId(Long jobId, Long candidateId);
}

