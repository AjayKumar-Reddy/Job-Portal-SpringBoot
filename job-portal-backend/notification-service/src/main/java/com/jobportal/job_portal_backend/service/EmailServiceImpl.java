package com.jobportal.job_portal_backend.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmailServiceImpl implements EmailService {

    private final JavaMailSender mailSender;

    @Override
    public void sendJobApplicationEmail(String recruiterEmail, String recruiterName, String candidateName, String candidateEmail, String jobTitle) {
        log.info("Sending job application email to recruiter: {}", recruiterEmail);
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(recruiterEmail);
            message.setSubject("New Application Received for: " + jobTitle);
            message.setText("Dear " + recruiterName + ",\n\n" +
                    "A new candidate has applied for your job opening: " + jobTitle + ".\n\n" +
                    "Candidate Details:\n" +
                    "Name: " + candidateName + "\n" +
                    "Email: " + candidateEmail + "\n\n" +
                    "Please login to the Job Portal to review their application and download their resume.\n\n" +
                    "Best regards,\nJob Portal Team");
            mailSender.send(message);
        } catch (Exception e) {
            log.error("Failed to send job application email to recruiter", e);
        }
    }

    @Override
    public void sendNewJobBroadcastEmail(String candidateEmail, String candidateName, String jobTitle, String companyName, String location, Double salary) {
        log.info("Sending new job alert email to candidate: {}", candidateEmail);
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(candidateEmail);
            message.setSubject("New Job Alert: " + jobTitle + " at " + companyName);
            message.setText("Dear " + candidateName + ",\n\n" +
                    "A new job matching your preferences has been posted on the Job Portal!\n\n" +
                    "Job Details:\n" +
                    "Title: " + jobTitle + "\n" +
                    "Company: " + companyName + "\n" +
                    "Location: " + location + "\n" +
                    "Salary: $" + salary + "\n\n" +
                    "Login to the Job Portal to apply now!\n\n" +
                    "Best regards,\nJob Portal Team");
            mailSender.send(message);
        } catch (Exception e) {
            log.error("Failed to send new job alert email to candidate: {}", candidateEmail, e);
        }
    }

    @Override
    public void sendApplicationStatusEmail(String candidateEmail, String candidateName, String jobTitle, String status, String companyName) {
        log.info("Sending application status alert email to candidate: {} with status: {}", candidateEmail, status);
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(candidateEmail);
            message.setSubject("Application Update: " + jobTitle + " at " + companyName);
            
            String statusText = status.equalsIgnoreCase("SHORTLISTED") ? "Shortlisted! 🎉" : "Not Selected";
            String bodyContent = status.equalsIgnoreCase("SHORTLISTED") 
                ? "Congratulations! You have been shortlisted for the next rounds of interviews. The team will reach out to you shortly."
                : "Thank you for taking the time to apply and interview with us. Unfortunately, we have decided to move forward with other candidates at this stage.";
            
            message.setText("Dear " + candidateName + ",\n\n" +
                    "There is an update on your job application for '" + jobTitle + "' at " + companyName + ".\n\n" +
                    "Status: " + statusText + "\n\n" +
                    bodyContent + "\n\n" +
                    "Best regards,\n" + companyName + " Recruitment Team");
            mailSender.send(message);
        } catch (Exception e) {
            log.error("Failed to send application status alert email to candidate: {}", candidateEmail, e);
        }
    }
}
