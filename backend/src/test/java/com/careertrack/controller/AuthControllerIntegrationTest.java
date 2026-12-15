package com.careertrack.controller;

import com.careertrack.CareerTrackApplication;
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

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(classes = CareerTrackApplication.class)
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuthControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @BeforeEach
    void cleanDatabase() {
        userRepository.deleteAll();
    }

    @Test
    void registerAndLoginSuccess() throws Exception {
        String registerPayload = """
                {
                  "fullName": "Raja",
                  "email": "raja@example.com",
                  "password": "StrongPassword123",
                  "role": "CANDIDATE"
                }
                """;

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registerPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.tokenType").value("Bearer"))
                .andExpect(jsonPath("$.data.accessToken").isNotEmpty())
                .andExpect(jsonPath("$.data.user.email").value("raja@example.com"))
                .andExpect(jsonPath("$.data.user.role").value("CANDIDATE"));

        String loginPayload = """
                {
                  "email": "raja@example.com",
                  "password": "StrongPassword123"
                }
                """;

        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(loginPayload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.accessToken").isNotEmpty())
                .andReturn();

        JsonNode root = objectMapper.readTree(loginResult.getResponse().getContentAsString());
        String token = root.path("data").path("accessToken").asText();

        mockMvc.perform(get("/api/auth/me")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.email").value("raja@example.com"))
                .andExpect(jsonPath("$.data.role").value("CANDIDATE"));
    }

    @Test
    void duplicateEmailReturnsConflict() throws Exception {
        String payload = """
                {
                  "fullName": "Raja",
                  "email": "raja@example.com",
                  "password": "StrongPassword123",
                  "role": "CANDIDATE"
                }
                """;

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    void invalidPasswordReturnsUnauthorized() throws Exception {
        String registerPayload = """
                {
                  "fullName": "Raja",
                  "email": "raja@example.com",
                  "password": "StrongPassword123",
                  "role": "CANDIDATE"
                }
                """;

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registerPayload))
                .andExpect(status().isCreated());

        String badLoginPayload = """
                {
                  "email": "raja@example.com",
                  "password": "WrongPassword"
                }
                """;

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(badLoginPayload))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    void privilegedRoleInRegistrationIsRejected() throws Exception {
        String adminPayload = """
                {
                  "fullName": "Attacker",
                  "email": "attacker@example.com",
                  "password": "StrongPassword123",
                  "role": "ADMIN"
                }
                """;

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(adminPayload))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    void roleRestrictionsEnforcedForCandidateAndRecruiterRoutes() throws Exception {
        String candidatePayload = """
                {
                  "fullName": "Candidate User",
                  "email": "candidate@example.com",
                  "password": "StrongPassword123",
                  "role": "CANDIDATE"
                }
                """;
        String recruiterPayload = """
                {
                  "fullName": "Recruiter User",
                  "email": "recruiter@example.com",
                  "password": "StrongPassword123",
                  "role": "RECRUITER"
                }
                """;

        MvcResult candidateResult = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(candidatePayload))
                .andExpect(status().isCreated())
                .andReturn();
        String candidateToken = objectMapper.readTree(candidateResult.getResponse().getContentAsString())
                .path("data").path("accessToken").asText();

        MvcResult recruiterResult = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(recruiterPayload))
                .andExpect(status().isCreated())
                .andReturn();
        String recruiterToken = objectMapper.readTree(recruiterResult.getResponse().getContentAsString())
                .path("data").path("accessToken").asText();

        // Unauthenticated request -> 401
        mockMvc.perform(get("/api/auth/me"))
                .andExpect(status().isUnauthorized());

        // Candidate accessing recruiter route -> 403
        mockMvc.perform(get("/api/jobs")
                        .header("Authorization", "Bearer " + candidateToken))
                .andExpect(status().isForbidden());

        // Recruiter accessing candidate route -> 403
        mockMvc.perform(get("/api/applications")
                        .header("Authorization", "Bearer " + recruiterToken))
                .andExpect(status().isForbidden());
    }
}
