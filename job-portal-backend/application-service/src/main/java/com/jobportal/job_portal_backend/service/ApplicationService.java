package com.jobportal.job_portal_backend.service;

import org.springframework.web.multipart.MultipartFile;

public interface ApplicationService {
    String applyForJob(Long jobId, MultipartFile file, String email);
}
