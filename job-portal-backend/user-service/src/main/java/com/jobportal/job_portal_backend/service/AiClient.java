package com.jobportal.job_portal_backend.service;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import java.util.Map;

@FeignClient(name = "notification-service", contextId = "aiClient")
public interface AiClient {
    @PostMapping("/api/ai/parse-resume")
    String parseResume(@RequestBody Map<String, String> request);
}
