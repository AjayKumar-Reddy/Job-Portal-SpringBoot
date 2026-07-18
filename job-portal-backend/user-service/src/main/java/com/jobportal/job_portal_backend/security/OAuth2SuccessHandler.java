package com.jobportal.job_portal_backend.security;

import com.jobportal.job_portal_backend.entity.Role;
import com.jobportal.job_portal_backend.entity.User;
import com.jobportal.job_portal_backend.repository.UserRepository;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.time.LocalDateTime;

@Component
@RequiredArgsConstructor
public class OAuth2SuccessHandler implements AuthenticationSuccessHandler {

    private final UserRepository userRepository;
    private final JwtService jwtService;

    @org.springframework.beans.factory.annotation.Value("${app.frontend.oauth2-redirect-url:http://localhost:3000/oauth-success}")
    private String frontendRedirectUrl;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request,
                                        HttpServletResponse response,
                                        Authentication authentication)
            throws IOException, ServletException {

        OAuth2User oAuth2User = (OAuth2User) authentication.getPrincipal();

        String email = oAuth2User.getAttribute("email");
        String name = oAuth2User.getAttribute("name");
        String bio = oAuth2User.getAttribute("bio");
        String location = oAuth2User.getAttribute("location");

        if (email == null) {
            email = oAuth2User.getAttribute("login") + "@github.com";
        }
        if (name == null) {
            name = oAuth2User.getAttribute("login");
        }
        if (bio == null) {
            bio = "GitHub User";
        }
        if (location == null) {
            location = "Not specified";
        }

        String finalEmail = email;
        String finalName = name;
        String finalBio = bio;
        String finalLocation = location;

        User user = userRepository.findByEmail(email)
                .orElseGet(() -> {
                    User newUser = new User();
                    newUser.setEmail(finalEmail);
                    newUser.setName(finalName);
                    newUser.setBio(finalBio);
                    newUser.setLocation(finalLocation);
                    newUser.setMobile(null);
                    newUser.setPassword(""); // no password
                    newUser.setRole(Role.CANDIDATE); // default role
                    newUser.setCreatedAt(LocalDateTime.now());
                    return userRepository.save(newUser);
                });

        String token = jwtService.generateToken(user.getEmail(), user.getRole().name());

        response.sendRedirect(
                frontendRedirectUrl + "?token=" + token
        );
    }
}
