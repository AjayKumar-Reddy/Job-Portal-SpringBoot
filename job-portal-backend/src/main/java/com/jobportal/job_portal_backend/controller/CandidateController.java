package com.jobportal.job_portal_backend.controller;

import com.jobportal.job_portal_backend.dto.ApplicationDto;
import com.jobportal.job_portal_backend.dto.UserDto;
import com.jobportal.job_portal_backend.service.ApplicationService;
import com.jobportal.job_portal_backend.service.CandidateService;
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
import org.springframework.web.multipart.MultipartFile;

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

    @PostMapping(value = "/resume/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<UserDto> uploadResume(
            @RequestParam("file") MultipartFile file,
            Authentication authentication) {

        return ResponseEntity.ok(candidateService.uploadResume(file, authentication));
    }

    @GetMapping("/resume")
    public ResponseEntity<Resource> downloadResume(Authentication authentication) {
        Resource resource = candidateService.downloadResume(authentication);
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + resource.getFilename() + "\"")
                .body(resource);
    }

    @DeleteMapping("/resume")
    public ResponseEntity<UserDto> deleteResume(Authentication authentication) {
        return ResponseEntity.ok(candidateService.deleteResume(authentication));
    }
}
