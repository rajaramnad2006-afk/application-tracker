package com.careertrack.mapper;

import com.careertrack.dto.resume.ResumeResponse;
import com.careertrack.entity.Resume;
import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.List;

@Component
public class ResumeMapper {

    public ResumeResponse toResponse(Resume resume) {
        List<String> skills = (resume.getParsedSkills() == null || resume.getParsedSkills().isBlank())
                ? List.of()
                : Arrays.stream(resume.getParsedSkills().split(","))
                        .map(String::trim)
                        .filter(s -> !s.isEmpty())
                        .toList();

        return new ResumeResponse(
                resume.getId(),
                resume.getOriginalFilename(),
                resume.getProcessingStatus(),
                skills,
                resume.getUploadedAt()
        );
    }
}
