package com.jobportal.job_portal_backend.security;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.core.ValueOperations;

import java.util.concurrent.TimeUnit;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class TokenBlacklistServiceImplTest {

    @Mock
    private RedisTemplate<String, Object> redisTemplate;

    @Mock
    private ValueOperations<String, Object> valueOperations;

    private TokenBlacklistService tokenBlacklistService;

    @BeforeEach
    void setUp() {
        tokenBlacklistService = new TokenBlacklistServiceImpl(redisTemplate);
    }

    @Test
    void testBlacklistTokenWithPositiveExpiry() {
        when(redisTemplate.opsForValue()).thenReturn(valueOperations);

        tokenBlacklistService.blacklistToken("my-jwt-token", 5000L);

        verify(valueOperations, times(1)).set(
                eq("jwt:blacklist:my-jwt-token"),
                eq("blacklisted"),
                eq(5000L),
                eq(TimeUnit.MILLISECONDS)
        );
    }

    @Test
    void testBlacklistTokenWithNegativeExpiry() {
        when(redisTemplate.opsForValue()).thenReturn(valueOperations);

        tokenBlacklistService.blacklistToken("my-jwt-token", -10L);

        verify(valueOperations, times(1)).set(
                eq("jwt:blacklist:my-jwt-token"),
                eq("blacklisted"),
                eq(1L),
                eq(TimeUnit.SECONDS)
        );
    }

    @Test
    void testIsTokenBlacklisted_True() {
        when(redisTemplate.hasKey("jwt:blacklist:my-jwt-token")).thenReturn(true);

        assertTrue(tokenBlacklistService.isTokenBlacklisted("my-jwt-token"));
    }

    @Test
    void testIsTokenBlacklisted_False() {
        when(redisTemplate.hasKey("jwt:blacklist:my-jwt-token")).thenReturn(false);

        assertFalse(tokenBlacklistService.isTokenBlacklisted("my-jwt-token"));
    }
}
