package com.jobportal.job_portal_backend.controller;

import com.jobportal.job_portal_backend.dto.ApplicationDto;
import com.jobportal.job_portal_backend.service.RecruiterService;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/recruiter")
@RequiredArgsConstructor
@PreAuthorize("hasRole('RECRUITER')")
@CrossOrigin
public class RecruiterController {

    private final RecruiterService recruiterService;

    @GetMapping({"/jobs/{jobId}/applications", "/applications/{jobId}"})
    public ResponseEntity<Page<ApplicationDto>> getApplicationsByJob(
            @PathVariable Long jobId,
            Pageable pageable) {
        return ResponseEntity.ok(recruiterService.getApplicationByJobId(jobId, pageable));
    }

    @PutMapping("/applications/{applicationId}/status")
    public ResponseEntity<Void> updateStatus(
            @PathVariable Long applicationId,
            @RequestParam(value = "status", required = false) String statusParam,
            jakarta.servlet.http.HttpServletRequest httpRequest,
            Authentication authentication) {
        String status = statusParam;
        if (status == null || status.isBlank()) {
            status = httpRequest.getParameter("status");
        }
        if ((status == null || status.isBlank()) && httpRequest.getContentType() != null 
                && httpRequest.getContentType().contains("application/json")) {
            try {
                java.util.Map<String, String> body = new com.fasterxml.jackson.databind.ObjectMapper()
                        .readValue(httpRequest.getInputStream(), java.util.Map.class);
                if (body != null) {
                    status = body.get("status");
                }
            } catch (Exception e) {
                // Ignore parse errors
            }
        }
        if (status == null || status.isBlank()) {
            return ResponseEntity.badRequest().build();
        }
        recruiterService.updateStatus(applicationId, status, authentication);
        return ResponseEntity.ok().build();
    }

    @GetMapping({"/applications/{applicationId}/resume", "/resume/{applicationId}"})
    public ResponseEntity<Resource> downloadResume(
            @PathVariable Long applicationId,
            Authentication authentication) {
        Resource resource = recruiterService.downloadApplicationResume(applicationId, authentication);
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + resource.getFilename() + "\"")
                .body(resource);
    }
}
