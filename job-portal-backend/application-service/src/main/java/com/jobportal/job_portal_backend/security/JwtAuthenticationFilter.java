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
    private final TokenBlacklistService tokenBlacklistService;

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain)
            throws ServletException, IOException {

        final String authHeader = request.getHeader("Authorization");
        log.debug("JwtAuthenticationFilter: Request URI: {}, Authorization Header: {}", request.getRequestURI(), authHeader != null ? "Present" : "Null");

        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            filterChain.doFilter(request, response);
            return;
        }

        String token = authHeader.substring(7);

        if (tokenBlacklistService.isTokenBlacklisted(token)) {
            log.warn("JwtAuthenticationFilter: Rejected request because token is blacklisted");
            filterChain.doFilter(request, response);
            return;
        }

        try {
            String email = jwtService.extractEmail(token);
            String role = jwtService.extractRole(token);
            if (role == null) {
                role = "CANDIDATE";
            }
            log.debug("JwtAuthenticationFilter: Extracted email: {}, role: {}", email, role);

            if (email != null && SecurityContextHolder.getContext().getAuthentication() == null) {
                UserDetails userDetails = org.springframework.security.core.userdetails.User
                        .builder()
                        .username(email)
                        .password("")
                        .roles(role)
                        .build();

                boolean isValid = jwtService.isTokenValid(token, userDetails.getUsername());
                log.debug("JwtAuthenticationFilter: Is token valid? {}", isValid);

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
                    log.debug("JwtAuthenticationFilter: SecurityContext authenticated for user: {}, authorities: {}", email, userDetails.getAuthorities());
                }
            }
        } catch (Exception e) {
            log.error("JwtAuthenticationFilter: Token verification failed", e);
        }

        filterChain.doFilter(request, response);
    }
}
