package com.careertrack.controller;

import com.careertrack.dto.application.CreateApplicationRequest;
import com.careertrack.dto.application.UpdateApplicationRequest;
import com.careertrack.dto.auth.RegisterRequest;
import com.careertrack.entity.ApplicationStatus;
import com.careertrack.entity.EmploymentType;
import com.careertrack.entity.Role;
import com.careertrack.repository.ApplicationStatusHistoryRepository;
import com.careertrack.repository.JobApplicationRepository;
import com.careertrack.repository.UserRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.time.LocalDate;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ApplicationControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private ApplicationStatusHistoryRepository historyRepository;

    @Autowired
    private JobApplicationRepository applicationRepository;

    @Autowired
    private UserRepository userRepository;

    @BeforeEach
    void cleanDb() {
        historyRepository.deleteAll();
        applicationRepository.deleteAll();
        userRepository.deleteAll();
    }

    @Test
    void candidateCrudAndStatusHistoryFlow() throws Exception {
        String candidateToken = registerAndGetToken("Raja", "raja@example.com", Role.CANDIDATE);

        CreateApplicationRequest createRequest = new CreateApplicationRequest(
                "Northstar Labs",
                "Backend Engineer",
                "https://northstar.example",
                "Remote",
                EmploymentType.FULL_TIME,
                "$145k-$175k",
                ApplicationStatus.APPLIED,
                LocalDate.of(2026, 12, 1),
                "Initial application",
                "Java and Spring Boot",
                88
        );

        MvcResult createResult = mockMvc.perform(post("/api/applications")
                        .header("Authorization", "Bearer " + candidateToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createRequest)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.company").value("Northstar Labs"))
                .andReturn();

        JsonNode createdJson = objectMapper.readTree(createResult.getResponse().getContentAsString());
        long appId = createdJson.get("data").get("id").asLong();

        mockMvc.perform(get("/api/applications")
                        .header("Authorization", "Bearer " + candidateToken)
                        .param("company", "northstar")
                        .param("status", "APPLIED"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements").value(1))
                .andExpect(jsonPath("$.data.content[0].id").value(appId));

        UpdateApplicationRequest updateRequest = new UpdateApplicationRequest(
                "Northstar Labs",
                "Senior Backend Engineer",
                "https://northstar.example",
                "Remote",
                EmploymentType.FULL_TIME,
                "$160k-$190k",
                ApplicationStatus.INTERVIEW,
                LocalDate.of(2026, 12, 1),
                "Technical interview scheduled",
                "Java and Spring Boot",
                90
        );

        mockMvc.perform(put("/api/applications/" + appId)
                        .header("Authorization", "Bearer " + candidateToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("INTERVIEW"))
                .andExpect(jsonPath("$.data.position").value("Senior Backend Engineer"));

        mockMvc.perform(get("/api/applications/" + appId + "/history")
                        .header("Authorization", "Bearer " + candidateToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(2));

        mockMvc.perform(delete("/api/applications/" + appId)
                        .header("Authorization", "Bearer " + candidateToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    void candidateCannotAccessAnotherCandidatesApplication() throws Exception {
        String ownerToken = registerAndGetToken("Owner", "owner@example.com", Role.CANDIDATE);
        String otherToken = registerAndGetToken("Other", "other@example.com", Role.CANDIDATE);

        CreateApplicationRequest createRequest = new CreateApplicationRequest(
                "Linear",
                "Product Engineer",
                null,
                "Remote",
                EmploymentType.FULL_TIME,
                null,
                ApplicationStatus.APPLIED,
                LocalDate.of(2026, 12, 2),
                null,
                null,
                null
        );

        MvcResult createResult = mockMvc.perform(post("/api/applications")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createRequest)))
                .andExpect(status().isCreated())
                .andReturn();

        long appId = objectMapper.readTree(createResult.getResponse().getContentAsString())
                .get("data").get("id").asLong();

        mockMvc.perform(get("/api/applications/" + appId)
                        .header("Authorization", "Bearer " + otherToken))
                .andExpect(status().isForbidden());
    }

    @Test
    void recruiterCannotAccessCandidateApplications() throws Exception {
        String recruiterToken = registerAndGetToken("Recruiter", "recruiter@example.com", Role.RECRUITER);

        mockMvc.perform(get("/api/applications")
                        .header("Authorization", "Bearer " + recruiterToken))
                .andExpect(status().isForbidden());
    }

    private String registerAndGetToken(String fullName, String email, Role role) throws Exception {
        RegisterRequest registerRequest = new RegisterRequest(fullName, email, "StrongPassword123", role);
        MvcResult result = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(registerRequest)))
                .andExpect(status().isCreated())
                .andReturn();

        return objectMapper.readTree(result.getResponse().getContentAsString())
                .get("data").get("accessToken").asText();
    }
}
