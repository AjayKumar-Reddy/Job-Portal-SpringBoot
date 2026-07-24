package com.jobportal.job_portal_backend.repository;

import com.jobportal.job_portal_backend.entity.Application;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ApplicationRepository extends JpaRepository<Application, Long> {
    Optional<Application> findByJobIdAndCandidateId(Long jobId, Long candidateId);
    Page<Application> findByCandidateId(Long candidateId, Pageable pageable);
    long countByJobId(Long jobId);
    Page<Application> findByJobId(Long jobId, Pageable pageable);
    boolean existsByJobIdAndCandidateId(Long jobId, Long candidateId);
}
