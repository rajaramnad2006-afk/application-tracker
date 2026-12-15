package com.careertrack.service;

import com.careertrack.dto.resume.ResumeResponse;
import com.careertrack.entity.ProcessingStatus;
import com.careertrack.entity.Resume;
import com.careertrack.entity.User;
import com.careertrack.exception.ResourceNotFoundException;
import com.careertrack.mapper.ResumeMapper;
import com.careertrack.repository.ResumeRepository;
import com.careertrack.repository.UserRepository;
import com.careertrack.util.PdfTextExtractor;
import com.careertrack.util.SkillExtractor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.Path;
import java.util.List;

@Service
public class ResumeService {

    private final ResumeRepository resumeRepository;
    private final UserRepository userRepository;
    private final FileStorageService fileStorageService;
    private final PdfTextExtractor pdfTextExtractor;
    private final SkillExtractor skillExtractor;
    private final ResumeMapper resumeMapper;

    public ResumeService(
            ResumeRepository resumeRepository,
            UserRepository userRepository,
            FileStorageService fileStorageService,
            PdfTextExtractor pdfTextExtractor,
            SkillExtractor skillExtractor,
            ResumeMapper resumeMapper
    ) {
        this.resumeRepository = resumeRepository;
        this.userRepository = userRepository;
        this.fileStorageService = fileStorageService;
        this.pdfTextExtractor = pdfTextExtractor;
        this.skillExtractor = skillExtractor;
        this.resumeMapper = resumeMapper;
    }

    @Transactional
    public ResumeResponse upload(Long userId, MultipartFile file) {
        User owner = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        FileStorageService.StoredFile stored = fileStorageService.storePdf(file);
        try {
            Path path = fileStorageService.loadPath(stored.storedFilename());
            String extractedText = pdfTextExtractor.extractText(path);
            List<String> skills = skillExtractor.extractSkills(extractedText);

            Resume resume = new Resume();
            resume.setUser(owner);
            resume.setOriginalFilename(stored.originalFilename());
            resume.setStoredFilename(stored.storedFilename());
            resume.setFilePath(stored.filePath());
            resume.setExtractedText(extractedText);
            resume.setParsedSkills(String.join(", ", skills));
            resume.setProcessingStatus(ProcessingStatus.COMPLETED);

            return resumeMapper.toResponse(resumeRepository.save(resume));
        } catch (RuntimeException ex) {
            fileStorageService.delete(stored.storedFilename());
            throw ex;
        }
    }

    @Transactional(readOnly = true)
    public List<ResumeResponse> listMyResumes(Long userId) {
        return resumeRepository.findByUserIdOrderByUploadedAtDesc(userId)
                .stream()
                .map(resumeMapper::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public ResumeResponse getById(Long userId, Long resumeId) {
        return resumeMapper.toResponse(findOwnedResume(userId, resumeId));
    }

    @Transactional
    public void delete(Long userId, Long resumeId) {
        Resume resume = findOwnedResume(userId, resumeId);
        resumeRepository.delete(resume);
        fileStorageService.delete(resume.getStoredFilename());
    }

    public Resume findOwnedResume(Long userId, Long resumeId) {
        Resume resume = resumeRepository.findById(resumeId)
                .orElseThrow(() -> new ResourceNotFoundException("Resume not found"));
        if (!resume.getUser().getId().equals(userId)) {
            throw new AccessDeniedException("You do not have permission to access this resume");
        }
        return resume;
    }
}
