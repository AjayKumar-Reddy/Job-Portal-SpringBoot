package com.jobportal.job_portal_backend.security;

public interface TokenBlacklistService {
    void blacklistToken(String token, long expiryMs);
    boolean isTokenBlacklisted(String token);
}
