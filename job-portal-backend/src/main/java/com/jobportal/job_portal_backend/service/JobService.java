package com.jobportal.job_portal_backend.service;

import com.jobportal.job_portal_backend.dto.JobRequest;
import com.jobportal.job_portal_backend.dto.JobResponse;
import org.jspecify.annotations.Nullable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;

public interface JobService {

    JobResponse createJob(JobRequest request, Authentication authentication);

    Page<JobResponse> getAllJobs(Pageable pageable);

    Page<JobResponse> search(String keyword, String location, Pageable pageable);

    Page<JobResponse> getRecruiterJobs(Authentication authentication, Pageable pageable);

    JobResponse apply(Long jobId, Authentication authentication);

    JobResponse getJobById(Long id);
}
