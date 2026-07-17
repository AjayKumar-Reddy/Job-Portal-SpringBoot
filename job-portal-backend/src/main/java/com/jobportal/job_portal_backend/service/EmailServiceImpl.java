package com.jobportal.job_portal_backend.service;

import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmailServiceImpl implements EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username:}")
    private String fromEmail;

    @Async
    @Override
    public void sendJobApplicationEmail(String recruiterEmail, String recruiterName, String candidateName, String candidateEmail, String jobTitle) {
        log.info("Sending job application email to recruiter: {}", recruiterEmail);
        if (recruiterEmail == null || recruiterEmail.isBlank()) {
            log.warn("Recruiter email is null or blank. Skipping email dispatch.");
            return;
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(fromEmail);
            helper.setTo(recruiterEmail);
            helper.setSubject("New Job Application: " + jobTitle);

            String htmlContent = "<div style=\"font-family: Arial, sans-serif; line-height: 1.6; color: #333;\">" +
                    "<h2 style=\"color: #007bff;\">New Job Application Alert</h2>" +
                    "<p>Hello " + (recruiterName != null ? recruiterName : "Recruiter") + ",</p>" +
                    "<p>We are excited to inform you that a candidate has applied for your job opening: <strong>" + jobTitle + "</strong>.</p>" +
                    "<table style=\"border-collapse: collapse; width: 100%; max-width: 600px; margin: 20px 0;\">" +
                    "  <tr style=\"background-color: #f8f9fa;\">" +
                    "    <td style=\"padding: 10px; border: 1px solid #ddd; font-weight: bold;\">Candidate Name</td>" +
                    "    <td style=\"padding: 10px; border: 1px solid #ddd;\">" + candidateName + "</td>" +
                    "  </tr>" +
                    "  <tr>" +
                    "    <td style=\"padding: 10px; border: 1px solid #ddd; font-weight: bold;\">Candidate Email</td>" +
                    "    <td style=\"padding: 10px; border: 1px solid #ddd;\">" + candidateEmail + "</td>" +
                    "  </tr>" +
                    "</table>" +
                    "<p>You can review their profile and resume by logging into the Job Portal dashboard.</p>" +
                    "<br>" +
                    "<p>Best regards,<br><strong>Job Portal Team</strong></p>" +
                    "</div>";

            helper.setText(htmlContent, true);
            mailSender.send(message);
            log.info("Job application email successfully sent to {}", recruiterEmail);
        } catch (Exception e) {
            log.error("Failed to send job application email to recruiter: {}", recruiterEmail, e);
        }
    }

    @Async
    @Override
    public void sendNewJobBroadcastEmail(String candidateEmail, String candidateName, String jobTitle, String companyName, String location, Double salary) {
        log.info("Sending new job broadcast email to candidate: {}", candidateEmail);
        if (candidateEmail == null || candidateEmail.isBlank()) {
            log.warn("Candidate email is null or blank. Skipping email dispatch.");
            return;
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(fromEmail);
            helper.setTo(candidateEmail);
            helper.setSubject("New Job Alert: " + jobTitle + " at " + companyName);

            String salaryStr = salary != null ? "$" + salary : "Competitive";
            String htmlContent = "<div style=\"font-family: Arial, sans-serif; line-height: 1.6; color: #333;\">" +
                    "<h2 style=\"color: #28a745;\">New Job Alert!</h2>" +
                    "<p>Hello " + (candidateName != null ? candidateName : "Job Seeker") + ",</p>" +
                    "<p>A new job posting matching the portal criteria has just been published:</p>" +
                    "<table style=\"border-collapse: collapse; width: 100%; max-width: 600px; margin: 20px 0;\">" +
                    "  <tr style=\"background-color: #f8f9fa;\">" +
                    "    <td style=\"padding: 10px; border: 1px solid #ddd; font-weight: bold;\">Job Title</td>" +
                    "    <td style=\"padding: 10px; border: 1px solid #ddd;\">" + jobTitle + "</td>" +
                    "  </tr>" +
                    "  <tr>" +
                    "    <td style=\"padding: 10px; border: 1px solid #ddd; font-weight: bold;\">Company</td>" +
                    "    <td style=\"padding: 10px; border: 1px solid #ddd;\">" + companyName + "</td>" +
                    "  </tr>" +
                    "  <tr style=\"background-color: #f8f9fa;\">" +
                    "    <td style=\"padding: 10px; border: 1px solid #ddd; font-weight: bold;\">Location</td>" +
                    "    <td style=\"padding: 10px; border: 1px solid #ddd;\">" + location + "</td>" +
                    "  </tr>" +
                    "  <tr>" +
                    "    <td style=\"padding: 10px; border: 1px solid #ddd; font-weight: bold;\">Salary</td>" +
                    "    <td style=\"padding: 10px; border: 1px solid #ddd;\">" + salaryStr + "</td>" +
                    "  </tr>" +
                    "</table>" +
                    "<p>Hurry up and apply before the positions get filled!</p>" +
                    "<br>" +
                    "<p>Best regards,<br><strong>Job Portal Team</strong></p>" +
                    "</div>";

            helper.setText(htmlContent, true);
            mailSender.send(message);
            log.info("New job broadcast email successfully sent to {}", candidateEmail);
        } catch (Exception e) {
            log.error("Failed to send new job broadcast email to candidate: {}", candidateEmail, e);
        }
    }
}
