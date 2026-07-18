package com.jobportal.job_portal_backend.controller;

import com.jobportal.job_portal_backend.dto.JobResponse;
import com.jobportal.job_portal_backend.service.AiService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
@CrossOrigin
public class AiController {

    private final AiService aiService;

    @PostMapping("/parse-resume")
    public ResponseEntity<String> parseResume(@RequestBody Map<String, String> request) {
        String text = request.get("text");
        if (text == null || text.trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Resume text cannot be empty");
        }
        return ResponseEntity.ok(aiService.parseResume(text));
    }

    @GetMapping("/recommend-jobs")
    public ResponseEntity<List<JobResponse>> recommendJobs(Authentication authentication) {
        return ResponseEntity.ok(aiService.recommendJobs(authentication));
    }

    @PostMapping("/cover-letter")
    public ResponseEntity<Map<String, String>> generateCoverLetter(@RequestBody Map<String, Long> request, Authentication authentication) {
        Long jobId = request.get("jobId");
        if (jobId == null) {
            return ResponseEntity.badRequest().build();
        }
        String letter = aiService.generateCoverLetter(jobId, authentication);
        return ResponseEntity.ok(Map.of("coverLetter", letter));
    }

    @PostMapping("/chat")
    public ResponseEntity<Map<String, String>> chat(@RequestBody Map<String, String> request, Authentication authentication) {
        String message = request.get("message");
        if (message == null || message.trim().isEmpty()) {
            return ResponseEntity.badRequest().build();
        }
        String reply = aiService.chatWithRAG(message, authentication);
        return ResponseEntity.ok(Map.of("reply", reply));
    }
}
