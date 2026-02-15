package com.jobportal.job_portal_backend.controller;

import com.jobportal.job_portal_backend.dto.ApplicationDto;
import com.jobportal.job_portal_backend.dto.CompanyDto;
import com.jobportal.job_portal_backend.entity.Application;
import com.jobportal.job_portal_backend.service.RecruiterService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/recruiter")
@RequiredArgsConstructor
@PreAuthorize("hasRole('RECRUITER')")
@CrossOrigin
public class RecruiterController {

    private final RecruiterService recruiterService;

    @PostMapping("/company")
    public ResponseEntity<CompanyDto> createCompany(
            @RequestBody CompanyDto dto,
            Authentication authentication) {

        return ResponseEntity.ok(
                recruiterService.createCompany(dto, authentication)
        );
    }

    @PutMapping("/applications/{applicationId}/status")
    public ResponseEntity<String> updateStatus(
            @PathVariable Long applicationId,
            @RequestParam String status,
            Authentication authentication) {

        recruiterService.updateStatus(applicationId, status, authentication);
        return ResponseEntity.ok("Status updated");
    }

    @DeleteMapping("/company/{companyId}")
    public ResponseEntity<String> deleteCompany(
            @PathVariable Long companyId,
            Authentication authentication) {
        recruiterService.deleteCompany(companyId, authentication);
        return ResponseEntity.ok("Company deleted");
    }

    @GetMapping("/companies")
    public ResponseEntity<List<CompanyDto>> getMyCompanies(
            Authentication authentication) {

        return ResponseEntity.ok(
                recruiterService.getMyCompanies(authentication)
        );
    }

    @GetMapping("/applications/{jobId}")
    public ResponseEntity<Page<ApplicationDto>> getApplications(
            @PathVariable Long jobId,
            Pageable pageable) {

        return ResponseEntity.ok(
                recruiterService.getApplicationByJobId(jobId, pageable)
        );
    }

    @DeleteMapping("/job/{jobId}")
    public ResponseEntity<String> deleteJob(@PathVariable Long jobId,Authentication authentication){
        recruiterService.deleteJob(jobId, authentication);
        return ResponseEntity.ok("Job deleted");
    }
}

