package com.careertrack.util;

import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Locale;

@Component
public class SkillExtractor {

    private static final List<String> KNOWN_SKILLS = List.of(
            "Java", "Spring Boot", "Spring Security", "Hibernate", "JPA",
            "MySQL", "PostgreSQL", "MongoDB", "Redis", "RabbitMQ",
            "Docker", "Kubernetes", "AWS", "GCP", "Azure",
            "React", "TypeScript", "JavaScript", "HTML", "CSS",
            "Python", "Go", "REST API", "GraphQL", "Git",
            "Maven", "Gradle", "JUnit", "Mockito", "CI/CD"
    );

    public List<String> extractSkills(String text) {
        if (text == null || text.isBlank()) {
            return List.of();
        }
        String normalized = text.toLowerCase(Locale.ROOT);
        return KNOWN_SKILLS.stream()
                .filter(skill -> normalized.contains(skill.toLowerCase(Locale.ROOT)))
                .toList();
    }
}
