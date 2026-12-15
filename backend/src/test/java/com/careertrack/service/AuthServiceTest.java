package com.careertrack.service;

import com.careertrack.dto.auth.AuthResponse;
import com.careertrack.dto.auth.LoginRequest;
import com.careertrack.dto.auth.RegisterRequest;
import com.careertrack.entity.Role;
import com.careertrack.entity.User;
import com.careertrack.exception.DuplicateResourceException;
import com.careertrack.repository.UserRepository;
import com.careertrack.security.JwtService;
import com.careertrack.security.UserPrincipal;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtService jwtService;

    @Mock
    private AuthenticationManager authenticationManager;

    @InjectMocks
    private AuthService authService;

    private User savedCandidate;

    @BeforeEach
    void setUp() {
        savedCandidate = new User();
        savedCandidate.setId(1L);
        savedCandidate.setFullName("Raja");
        savedCandidate.setEmail("raja@example.com");
        savedCandidate.setPasswordHash("$2a$10$hashedPassword");
        savedCandidate.setRole(Role.CANDIDATE);
    }

    @Test
    void registerSuccess() {
        RegisterRequest request = new RegisterRequest("Raja", "Raja@Example.com", "StrongPassword123", Role.CANDIDATE);
        when(userRepository.existsByEmailIgnoreCase("raja@example.com")).thenReturn(false);
        when(passwordEncoder.encode("StrongPassword123")).thenReturn("$2a$10$hashedPassword");
        when(userRepository.save(any(User.class))).thenReturn(savedCandidate);
        when(jwtService.generateToken(any(UserPrincipal.class))).thenReturn("jwt-token");

        AuthResponse response = authService.register(request);

        assertThat(response.accessToken()).isEqualTo("jwt-token");
        assertThat(response.tokenType()).isEqualTo("Bearer");
        assertThat(response.user().id()).isEqualTo(1L);
        assertThat(response.user().email()).isEqualTo("raja@example.com");
        assertThat(response.user().role()).isEqualTo(Role.CANDIDATE);
    }

    @Test
    void registerDuplicateEmailThrowsConflict() {
        RegisterRequest request = new RegisterRequest("Raja", "raja@example.com", "StrongPassword123", Role.CANDIDATE);
        when(userRepository.existsByEmailIgnoreCase("raja@example.com")).thenReturn(true);

        assertThatThrownBy(() -> authService.register(request))
                .isInstanceOf(DuplicateResourceException.class)
                .hasMessageContaining("already exists");

        verify(userRepository, never()).save(any());
    }

    @Test
    void loginSuccess() {
        LoginRequest request = new LoginRequest("raja@example.com", "StrongPassword123");
        UserPrincipal principal = new UserPrincipal(savedCandidate);
        Authentication authentication = mock(Authentication.class);
        when(authentication.getPrincipal()).thenReturn(principal);
        when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class)))
                .thenReturn(authentication);
        when(jwtService.generateToken(principal)).thenReturn("jwt-token");

        AuthResponse response = authService.login(request);

        assertThat(response.accessToken()).isEqualTo("jwt-token");
        assertThat(response.user().email()).isEqualTo("raja@example.com");
    }

    @Test
    void loginInvalidPasswordThrowsBadCredentials() {
        LoginRequest request = new LoginRequest("raja@example.com", "WrongPass");
        when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class)))
                .thenThrow(new BadCredentialsException("Bad credentials"));

        assertThatThrownBy(() -> authService.login(request))
                .isInstanceOf(BadCredentialsException.class);
    }
}
