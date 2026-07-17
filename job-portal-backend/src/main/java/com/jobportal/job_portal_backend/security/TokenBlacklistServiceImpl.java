package com.jobportal.job_portal_backend.security;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.util.concurrent.TimeUnit;

@Slf4j
@Service
@RequiredArgsConstructor
public class TokenBlacklistServiceImpl implements TokenBlacklistService {

    private final RedisTemplate<String, Object> redisTemplate;
    private static final String BLACKLIST_KEY_PREFIX = "jwt:blacklist:";

    @Override
    public void blacklistToken(String token, long expiryMs) {
        String key = BLACKLIST_KEY_PREFIX + token;
        log.info("Blacklisting token with key: {}, TTL: {} ms", key, expiryMs);
        if (expiryMs > 0) {
            redisTemplate.opsForValue().set(key, "blacklisted", expiryMs, TimeUnit.MILLISECONDS);
        } else {
            // Already expired or invalid, store with minimal TTL
            redisTemplate.opsForValue().set(key, "blacklisted", 1, TimeUnit.SECONDS);
        }
    }

    @Override
    public boolean isTokenBlacklisted(String token) {
        String key = BLACKLIST_KEY_PREFIX + token;
        Boolean isBlacklisted = redisTemplate.hasKey(key);
        boolean result = Boolean.TRUE.equals(isBlacklisted);
        if (result) {
            log.warn("Access attempt with blacklisted token: {}", key);
        }
        return result;
    }
}
