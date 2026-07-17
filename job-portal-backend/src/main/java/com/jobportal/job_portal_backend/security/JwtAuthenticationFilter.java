package com.jobportal.job_portal_backend.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Slf4j
@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final CustomUserDetailsService userDetailsService;
    private final TokenBlacklistService tokenBlacklistService;

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain)
            throws ServletException, IOException {

        final String authHeader = request.getHeader("Authorization");
        log.info("JwtAuthenticationFilter: Request URI: {}, Authorization Header: {}", request.getRequestURI(), authHeader != null ? "Present" : "Null");

        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            log.info("JwtAuthenticationFilter: No Bearer token found in request headers");
            filterChain.doFilter(request, response);
            return;
        }

        String token = authHeader.substring(7);

        // Check if token is blacklisted
        if (tokenBlacklistService.isTokenBlacklisted(token)) {
            log.warn("JwtAuthenticationFilter: Rejected request because token is blacklisted");
            filterChain.doFilter(request, response);
            return;
        }

        try {
            String email = jwtService.extractEmail(token);
            log.info("JwtAuthenticationFilter: Extracted email from token: {}", email);

            if (email != null &&
                    SecurityContextHolder.getContext().getAuthentication() == null) {

                UserDetails userDetails =
                        userDetailsService.loadUserByUsername(email);

                boolean isValid = jwtService.isTokenValid(token, userDetails.getUsername());
                log.info("JwtAuthenticationFilter: Is token valid? {}", isValid);

                if (isValid) {
                    UsernamePasswordAuthenticationToken authToken =
                            new UsernamePasswordAuthenticationToken(
                                    userDetails,
                                    null,
                                    userDetails.getAuthorities()
                            );

                    authToken.setDetails(
                            new WebAuthenticationDetailsSource()
                                    .buildDetails(request)
                    );

                    SecurityContextHolder.getContext()
                            .setAuthentication(authToken);
                    log.info("JwtAuthenticationFilter: SecurityContext authenticated for user: {}, authorities: {}", email, userDetails.getAuthorities());
                }
            }
        } catch (Exception e) {
            log.error("JwtAuthenticationFilter: Token verification failed", e);
        }

        filterChain.doFilter(request, response);
    }
}