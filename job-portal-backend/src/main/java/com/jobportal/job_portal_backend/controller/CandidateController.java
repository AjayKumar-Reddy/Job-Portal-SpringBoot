package com.jobportal.job_portal_backend.controller;

import com.jobportal.job_portal_backend.dto.ApplicationDto;
import com.jobportal.job_portal_backend.entity.Application;
import com.jobportal.job_portal_backend.service.ApplicationService;
import com.jobportal.job_portal_backend.service.CandidateService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/candidate")
@RequiredArgsConstructor
@PreAuthorize("hasRole('CANDIDATE')")
@CrossOrigin
public class CandidateController {

    private final CandidateService candidateService;
    private final ApplicationService applicationService;

    @PostMapping("/apply/{jobId}")
    public ResponseEntity<String> applyForJob(
            @PathVariable Long jobId,
            Authentication authentication) {

        String email = authentication.getName();

        return ResponseEntity.ok(
                applicationService.applyForJob(jobId, email)
        );
    }


    @GetMapping("/applications")
    public ResponseEntity<Page<ApplicationDto>> getMyApplications(
            Authentication authentication,
            Pageable pageable) {



        return ResponseEntity.ok(
                candidateService.findCandidateById(authentication, pageable)
        );
    }
}
