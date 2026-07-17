package com.jobportal.job_portal_backend.service;

import com.jobportal.job_portal_backend.dto.ApplicationDto;
import com.jobportal.job_portal_backend.dto.UserDto;
import org.springframework.core.io.Resource;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.web.multipart.MultipartFile;

public interface CandidateService {
    Page<ApplicationDto> findCandidateById(Authentication authentication, Pageable pageable);
    UserDto uploadResume(MultipartFile file, Authentication authentication);
    Resource downloadResume(Authentication authentication);
    Resource downloadResumeByCandidateId(Long candidateId, Authentication authentication);
    UserDto deleteResume(Authentication authentication);
}
