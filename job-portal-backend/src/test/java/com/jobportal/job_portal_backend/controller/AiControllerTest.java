package com.jobportal.job_portal_backend.controller;

import com.jobportal.job_portal_backend.dto.JobResponse;
import com.jobportal.job_portal_backend.service.AiService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.Collections;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@ExtendWith(MockitoExtension.class)
public class AiControllerTest {

    private MockMvc mockMvc;

    @Mock
    private AiService aiService;

    @InjectMocks
    private AiController aiController;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(aiController).build();
    }

    @Test
    void testParseResume() throws Exception {
        when(aiService.parseResume("raw resume text")).thenReturn("{\"name\":\"Parsed Name\"}");

        mockMvc.perform(post("/api/ai/parse-resume")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"text\":\"raw resume text\"}"))
                .andExpect(status().isOk())
                .andExpect(content().string("{\"name\":\"Parsed Name\"}"));
    }

    @Test
    void testRecommendJobs() throws Exception {
        JobResponse response = JobResponse.builder().id(1L).title("Staff Dev").build();
        when(aiService.recommendJobs(any())).thenReturn(Collections.singletonList(response));

        mockMvc.perform(get("/api/ai/recommend-jobs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].title").value("Staff Dev"));
    }

    @Test
    void testGenerateCoverLetter() throws Exception {
        when(aiService.generateCoverLetter(eq(1L), any())).thenReturn("Generated cover letter text");

        mockMvc.perform(post("/api/ai/cover-letter")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"jobId\":1}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.coverLetter").value("Generated cover letter text"));
    }

    @Test
    void testChat() throws Exception {
        when(aiService.chatWithRAG(eq("hi"), any())).thenReturn("hello back");

        mockMvc.perform(post("/api/ai/chat")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"message\":\"hi\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.reply").value("hello back"));
    }
}
