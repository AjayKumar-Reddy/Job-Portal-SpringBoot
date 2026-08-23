package com.jobportal.job_portal_backend.config;

import feign.RequestInterceptor;
import feign.RequestTemplate;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

/**
 * Feign configuration that propagates the JWT Authorization header
 * from the incoming HTTP request to outgoing Feign inter-service calls.
 * Without this, calls from user-service to ai-service (or any other
 * secured service) fail with 403 Forbidden.
 */
@Configuration
public class FeignConfig {

    @Bean
    public RequestInterceptor authorizationRequestInterceptor() {
        return (RequestTemplate template) -> {
            ServletRequestAttributes attributes =
                    (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
            if (attributes != null) {
                HttpServletRequest request = attributes.getRequest();
                String authHeader = request.getHeader("Authorization");
                if (authHeader != null && !authHeader.isEmpty()) {
                    template.header("Authorization", authHeader);
                }
            }
        };
    }
}
