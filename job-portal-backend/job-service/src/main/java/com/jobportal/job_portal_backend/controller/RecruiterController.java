package com.jobportal.job_portal_backend.controller;

import com.jobportal.job_portal_backend.dto.CompanyDto;
import com.jobportal.job_portal_backend.service.RecruiterService;
import lombok.RequiredArgsConstructor;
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

    @PostMapping({"/companies", "/company"})
    public ResponseEntity<CompanyDto> createCompany(@RequestBody CompanyDto dto, Authentication authentication) {
        return ResponseEntity.ok(recruiterService.createCompany(dto, authentication));
    }

    @GetMapping("/companies")
    public ResponseEntity<List<CompanyDto>> getMyCompanies(Authentication authentication) {
        return ResponseEntity.ok(recruiterService.getMyCompanies(authentication));
    }

    @DeleteMapping({"/jobs/{jobId}", "/job/{jobId}"})
    public ResponseEntity<Void> deleteJob(@PathVariable Long jobId, Authentication authentication) {
        recruiterService.deleteJob(jobId, authentication);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping({"/companies/{companyId}", "/company/{companyId}"})
    public ResponseEntity<Void> deleteCompany(@PathVariable Long companyId, Authentication authentication) {
        recruiterService.deleteCompany(companyId, authentication);
        return ResponseEntity.ok().build();
    }
}
