package com.jobportal.job_portal_backend.repository;

import com.jobportal.job_portal_backend.entity.Company;
import com.jobportal.job_portal_backend.entity.Job;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;


import java.util.List;

@Repository
public interface JobRepository extends JpaRepository<Job, Long> {

    Page<Job> findByCompany(Company company, Pageable pageable);

    @Query("""
        SELECT j FROM Job j
        WHERE j.title LIKE CONCAT('%', :keyword, '%')
        AND j.location LIKE CONCAT('%', :location, '%')
    """)
    Page<Job> search(@Param("keyword") String keyword,
                     @Param("location") String location,
                     Pageable pageable);

    @Query("""
    SELECT j FROM Job j
    WHERE j.company.recruiter.id = :recruiterId
""")
    Page<Job> findByRecruiterId(@Param("recruiterId") Long recruiterId,
                                Pageable pageable);
}

