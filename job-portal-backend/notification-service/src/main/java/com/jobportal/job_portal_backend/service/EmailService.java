package com.jobportal.job_portal_backend.service;

public interface EmailService {
    void sendJobApplicationEmail(String recruiterEmail, String recruiterName, String candidateName, String candidateEmail, String jobTitle);
    void sendNewJobBroadcastEmail(String candidateEmail, String candidateName, String jobTitle, String companyName, String location, Double salary);
    void sendApplicationStatusEmail(String candidateEmail, String candidateName, String jobTitle, String status, String companyName);
}
