package com.jobportal.job_portal_backend.service;

import com.jobportal.job_portal_backend.dto.JobResponse;
import org.springframework.security.core.Authentication;
import java.util.List;

public interface AiService {
    String parseResume(String resumeText);
    List<JobResponse> recommendJobs(Authentication authentication);
    String generateCoverLetter(Long jobId, Authentication authentication);
    String chatWithRAG(String message, Authentication authentication);
}
