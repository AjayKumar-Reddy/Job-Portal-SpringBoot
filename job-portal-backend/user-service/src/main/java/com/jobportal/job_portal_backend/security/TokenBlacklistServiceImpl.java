package com.jobportal.job_portal_backend.security;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.util.DigestUtils;

import java.nio.charset.StandardCharsets;
import java.util.concurrent.TimeUnit;

@Slf4j
@Service
@RequiredArgsConstructor
public class TokenBlacklistServiceImpl implements TokenBlacklistService {

    private final RedisTemplate<String, Object> redisTemplate;
    private static final String BLACKLIST_KEY_PREFIX = "jwt:blacklist:";

    private String keyFor(String token) {
        return BLACKLIST_KEY_PREFIX + DigestUtils.md5DigestAsHex(token.getBytes(StandardCharsets.UTF_8));
    }

    @Override
    public void blacklistToken(String token, long expiryMs) {
        String key = keyFor(token);
        log.debug("Blacklisting token, TTL: {} ms", expiryMs);
        if (expiryMs > 0) {
            redisTemplate.opsForValue().set(key, "blacklisted", expiryMs, TimeUnit.MILLISECONDS);
        } else {
            redisTemplate.opsForValue().set(key, "blacklisted", 1, TimeUnit.SECONDS);
        }
    }

    @Override
    public boolean isTokenBlacklisted(String token) {
        Boolean isBlacklisted = redisTemplate.hasKey(keyFor(token));
        return Boolean.TRUE.equals(isBlacklisted);
    }
}
