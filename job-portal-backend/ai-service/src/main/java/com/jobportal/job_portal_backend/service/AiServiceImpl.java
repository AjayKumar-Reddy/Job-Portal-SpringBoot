package com.jobportal.job_portal_backend.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.jobportal.job_portal_backend.dto.JobResponse;
import com.jobportal.job_portal_backend.dto.mapper.PortalMapper;
import com.jobportal.job_portal_backend.entity.Job;
import com.jobportal.job_portal_backend.entity.User;
import com.jobportal.job_portal_backend.exception.ResourceNotFoundException;
import com.jobportal.job_portal_backend.repository.JobRepository;
import com.jobportal.job_portal_backend.repository.UserRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

import java.net.HttpURLConnection;
import java.net.URL;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
public class AiServiceImpl implements AiService {

    private final ChatClient googleChatClient;
    private final ChatClient ollamaChatClient;
    private final JobRepository jobRepository;
    private final UserRepository userRepository;
    private final PortalMapper portalMapper;
    private final ObjectMapper objectMapper;

    @Value("${spring.ai.google.genai.api-key:mock-key}")
    private String geminiApiKey;

    @Value("${spring.ai.ollama.base-url:http://localhost:11434}")
    private String ollamaBaseUrl;

    @Autowired
    public AiServiceImpl(
            @Qualifier("googleChatClient") ChatClient googleChatClient,
            @Qualifier("ollamaChatClient") ChatClient ollamaChatClient,
            JobRepository jobRepository,
            UserRepository userRepository,
            PortalMapper portalMapper) {
        this.googleChatClient = googleChatClient;
        this.ollamaChatClient = ollamaChatClient;
        this.jobRepository = jobRepository;
        this.userRepository = userRepository;
        this.portalMapper = portalMapper;
        this.objectMapper = new ObjectMapper();
    }

    private boolean isGeminiConfigured() {
        return geminiApiKey != null && !geminiApiKey.isEmpty() && !geminiApiKey.equals("mock-key");
    }

    private boolean isOllamaRunning() {
        try {
            URL url = new URL(ollamaBaseUrl + "/api/tags");
            HttpURLConnection conn = (HttpURLConnection) url.openConnection();
            conn.setRequestMethod("GET");
            conn.setConnectTimeout(1500);
            conn.setReadTimeout(1500);
            int code = conn.getResponseCode();
            conn.disconnect();
            return code == 200;
        } catch (Exception e) {
            return false;
        }
    }

    /**
     * Returns a ChatClient for simple tasks (like RAG Chat and Resume Parsing).
     * Prefers local Ollama if running, otherwise falls back to Gemini.
     */
    private ChatClient getSimpleTaskClient() {
        if (isGeminiConfigured()) {
            log.info("Using Google Gemini API for simple AI request");
            return googleChatClient;
        }
        if (isOllamaRunning()) {
            log.info("Using local Ollama for simple AI request (Gemini not configured)");
            return ollamaChatClient;
        }
        log.warn("No AI provider available for simple task. Using fallback.");
        return null;
    }

    /**
     * Returns a ChatClient for large/complex tasks (like Job Recommendation and Cover Letter).
     * Prefers Gemini if configured, otherwise falls back to local Ollama.
     */
    private ChatClient getLargeTaskClient() {
        if (isGeminiConfigured()) {
            log.info("Using Google Gemini API for complex AI request");
            return googleChatClient;
        }
        if (isOllamaRunning()) {
            log.info("Using local Ollama for complex AI request (Gemini not configured)");
            return ollamaChatClient;
        }
        log.warn("No AI provider available for complex task. Using fallback.");
        return null;
    }

    @Override
    public String parseResume(String resumeText) {
        ChatClient client = getSimpleTaskClient();
        if (client != null) {
            try {
                String prompt = "Parse the following raw resume text and extract key details: Name, Email, Mobile, Location, Bio/Professional Summary, and list of Skills (comma-separated). Return the output strictly as a JSON object with keys: name, email, mobile, location, bio, skills. Do not include markdown wraps like ```json. \nResume: " + resumeText;
                String response = client.prompt().user(prompt).call().content();
                log.info("Resume parsed successfully by AI");
                return response;
            } catch (Exception e) {
                log.warn("AI resume parsing failed: {}. Returning fallback.", e.getMessage());
            }
        }
        // Fallback: simple keyword extraction from the text itself
        return "{\n" +
                "  \"name\": \"" + extractLine(resumeText, 0) + "\",\n" +
                "  \"email\": \"" + extractEmail(resumeText) + "\",\n" +
                "  \"mobile\": null,\n" +
                "  \"location\": \"Not extracted\",\n" +
                "  \"bio\": \"" + escapeJson(resumeText.length() > 200 ? resumeText.substring(0, 200) : resumeText) + "\",\n" +
                "  \"skills\": \"Please configure Gemini API or run Ollama for AI-powered extraction\"\n" +
                "}";
    }

    @Override
    public List<JobResponse> recommendJobs(Authentication authentication) {
        String email = authentication.getName();
        User candidate = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        List<Job> allJobs = jobRepository.findAll();
        if (allJobs.isEmpty()) {
            return new ArrayList<>();
        }

        ChatClient client = getLargeTaskClient();
        if (client != null) {
            try {
                String candidateInfo = String.format("Skills: %s. Bio: %s. Location: %s.",
                        candidate.getSkills() != null ? candidate.getSkills() : "None",
                        candidate.getBio() != null ? candidate.getBio() : "None",
                        candidate.getLocation() != null ? candidate.getLocation() : "None");

                StringBuilder jobsListStr = new StringBuilder();
                for (Job job : allJobs) {
                    jobsListStr.append(String.format("ID: %d, Title: %s, Company: %s, Required Skills: %s, Location: %s, Description: %s\n",
                            job.getId(), job.getTitle(),
                            job.getCompany() != null ? job.getCompany().getName() : "Unknown",
                            job.getRequiredSkills() != null ? job.getRequiredSkills() : "None",
                            job.getLocation(), job.getDescription()));
                }

                String prompt = "Based on the candidate profile:\n" + candidateInfo + "\n" +
                        "Evaluate the following job listings and return the IDs of the top 3 most relevant jobs, formatted as a JSON array of integers like [1, 2, 3] and nothing else:\n" +
                        jobsListStr.toString();

                String response = client.prompt().user(prompt).call().content();
                String cleanJson = response.replaceAll("```json|```", "").trim();
                List<Integer> ids = objectMapper.readValue(cleanJson, objectMapper.getTypeFactory().constructCollectionType(List.class, Integer.class));

                return allJobs.stream()
                        .filter(j -> ids.contains(j.getId().intValue()))
                        .map(portalMapper::toJobResponse)
                        .collect(Collectors.toList());
            } catch (Exception e) {
                log.warn("AI job recommendations failed: {}. Using fallback.", e.getMessage());
            }
        }

        // Fallback: return first 3 jobs
        log.info("Returning fallback job recommendations (first 3 jobs from database)");
        return allJobs.stream()
                .limit(3)
                .map(portalMapper::toJobResponse)
                .collect(Collectors.toList());
    }

    @Override
    public String generateCoverLetter(Long jobId, Authentication authentication) {
        String email = authentication.getName();
        User candidate = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found"));

        ChatClient client = getLargeTaskClient();
        if (client != null) {
            try {
                String prompt = String.format(
                        "Write a professional cover letter for %s (email: %s) applying for the job '%s' at '%s'.\n" +
                        "Candidate details:\nLocation: %s\nSkills: %s\nBio: %s\n\n" +
                        "Job Details:\nLocation: %s\nRequired Skills: %s\nDescription: %s\n\n" +
                        "Write a formal, tailored cover letter. Do not include markdown wraps.",
                        candidate.getName(), candidate.getEmail(), job.getTitle(),
                        job.getCompany() != null ? job.getCompany().getName() : "Company",
                        candidate.getLocation(),
                        candidate.getSkills() != null ? candidate.getSkills() : "None",
                        candidate.getBio() != null ? candidate.getBio() : "None",
                        job.getLocation(),
                        job.getRequiredSkills() != null ? job.getRequiredSkills() : "None",
                        job.getDescription()
                );
                return client.prompt().user(prompt).call().content();
            } catch (Exception e) {
                log.warn("AI Cover Letter generation failed: {}. Using fallback template.", e.getMessage());
            }
        }

        // Fallback template
        String companyName = job.getCompany() != null ? job.getCompany().getName() : "the Company";
        return String.format(
                "Dear Hiring Team at %s,\n\n" +
                "I am writing to express my strong interest in the %s position listed on JobPortal.\n\n" +
                "With my professional background%s, I am confident I can contribute meaningfully to your team%s.\n\n" +
                "I would welcome the opportunity to discuss how my experience aligns with the requirements of this role.\n\n" +
                "Thank you for considering my application.\n\n" +
                "Sincerely,\n%s\n%s",
                companyName, job.getTitle(),
                candidate.getBio() != null ? " in " + candidate.getBio() : "",
                job.getLocation() != null ? " in " + job.getLocation() : "",
                candidate.getName() != null ? candidate.getName() : "Candidate",
                candidate.getEmail()
        );
    }

    @Override
    public String chatWithRAG(String message, Authentication authentication) {
        // Retrieve jobs matching the message context (search by keyword, location empty)
        Pageable pageable = PageRequest.of(0, 5);
        List<Job> matchedJobs;
        try {
            matchedJobs = jobRepository.search(message, "", pageable).getContent();
        } catch (Exception e) {
            log.warn("Job search for RAG context failed: {}", e.getMessage());
            matchedJobs = new ArrayList<>();
        }

        StringBuilder context = new StringBuilder();
        if (matchedJobs.isEmpty()) {
            // Try broader match — get all jobs
            List<Job> allJobs = jobRepository.findAll();
            if (!allJobs.isEmpty()) {
                context.append("Here are all active job postings on the platform:\n");
                for (Job job : allJobs.subList(0, Math.min(5, allJobs.size()))) {
                    context.append(String.format("- Title: %s at %s. Location: %s. Salary: $%d. ID: %d\n",
                            job.getTitle(),
                            job.getCompany() != null ? job.getCompany().getName() : "Company",
                            job.getLocation(), job.getSalary() != null ? job.getSalary().longValue() : 0L, job.getId()));
                }
            } else {
                context.append("No active job postings currently on the platform.");
            }
        } else {
            context.append("Here are matching job postings:\n");
            for (Job job : matchedJobs) {
                context.append(String.format("- Title: %s at %s. Location: %s. Description: %s. Salary: $%d. ID: %d\n",
                        job.getTitle(),
                        job.getCompany() != null ? job.getCompany().getName() : "Company",
                        job.getLocation(), job.getDescription(),
                        job.getSalary() != null ? job.getSalary().longValue() : 0L, job.getId()));
            }
        }

        ChatClient client = getLargeTaskClient();
        if (client != null) {
            try {
                String prompt = "You are 'JobPortal AI Assistant', a friendly career and job search assistant. " +
                        "Use the following active jobs database context to answer the user's questions: \n" +
                        context.toString() + "\n\n" +
                        "If the user asks about jobs, guide them using the context above. If they ask generic questions, reply helpfully. \n" +
                        "User query: " + message;
                return client.prompt().user(prompt).call().content();
            } catch (Exception e) {
                log.warn("AI Chatbot with RAG failed: {}. Using fallback.", e.getMessage());
            }
        }

        // Fallback rule-based response using the context we already built
        if (!matchedJobs.isEmpty()) {
            StringBuilder reply = new StringBuilder("Here are some jobs I found on the platform matching your query:\n\n");
            for (Job job : matchedJobs) {
                reply.append(String.format("• **%s** at %s (%s) - Salary: $%d\n",
                        job.getTitle(),
                        job.getCompany() != null ? job.getCompany().getName() : "Company",
                        job.getLocation(),
                        job.getSalary() != null ? job.getSalary().longValue() : 0L));
            }
            reply.append("\nTo get AI-powered insights, please set your GEMINI_API_KEY or start Ollama locally.");
            return reply.toString();
        }

        return "Hello! I'm the JobPortal Assistant. I can help you find jobs on this platform. " +
                "Try asking about specific roles like 'developer jobs' or 'remote positions'. " +
                "\n\nNote: For advanced AI-powered conversation, please configure your GEMINI_API_KEY in the .env file or start Ollama locally.";
    }

    // Helper: extract first line from text
    private String extractLine(String text, int lineIndex) {
        String[] lines = text.split("\\n");
        if (lines.length > lineIndex) {
            return escapeJson(lines[lineIndex].trim());
        }
        return "Not extracted";
    }

    // Helper: extract email from text
    private String extractEmail(String text) {
        java.util.regex.Matcher m = java.util.regex.Pattern.compile("[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}").matcher(text);
        return m.find() ? m.group() : "not-found@example.com";
    }

    // Helper: escape JSON string
    private String escapeJson(String s) {
        return s.replace("\\", "\\\\").replace("\"", "\\\"").replace("\n", " ").replace("\r", "");
    }
}
