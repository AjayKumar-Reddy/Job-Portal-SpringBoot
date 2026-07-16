package com.jobportal.job_portal_backend.controller;

import com.jobportal.job_portal_backend.dto.JobRequest;
import com.jobportal.job_portal_backend.dto.JobResponse;
import com.jobportal.job_portal_backend.service.JobService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@CrossOrigin
public class JobController {

    private final JobService jobService;

    // PUBLIC
    @GetMapping("/jobs")
    public ResponseEntity<Page<JobResponse>> getAllJobs(Pageable pageable) {
        return ResponseEntity.ok(jobService.getAllJobs(pageable));
    }

    @GetMapping("/jobs/{id}")
    public ResponseEntity<JobResponse> getJobById(@PathVariable Long id) {
        return ResponseEntity.ok(jobService.getJobById(id));
    }

    // PUBLIC SEARCH
    @GetMapping("/jobs/search")
    public ResponseEntity<Page<JobResponse>> searchJobs(
            @RequestParam String keyword,
            @RequestParam String location,
            Pageable pageable) {

        return ResponseEntity.ok(
                jobService.search(keyword, location, pageable)
        );
    }

    // RECRUITER ONLY
    @PostMapping("/recruiter/job")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<JobResponse> createJob(
            @Valid @RequestBody JobRequest request,
            Authentication authentication) {

        return ResponseEntity.ok(
                jobService.createJob(request, authentication)
        );
    }

    @GetMapping("/recruiter/jobs")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<Page<JobResponse>> getRecruiterJobs(
            Authentication authentication,
            Pageable pageable) {

        return ResponseEntity.ok(
                jobService.getRecruiterJobs(authentication, pageable)
        );
    }
}

