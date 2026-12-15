package com.careertrack.service;

import com.careertrack.dto.resume.ResumeResponse;
import com.careertrack.entity.ProcessingStatus;
import com.careertrack.entity.Resume;
import com.careertrack.entity.Role;
import com.careertrack.entity.User;
import com.careertrack.mapper.ResumeMapper;
import com.careertrack.repository.ResumeRepository;
import com.careertrack.repository.UserRepository;
import com.careertrack.util.PdfTextExtractor;
import com.careertrack.util.SkillExtractor;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.api.io.TempDir;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.access.AccessDeniedException;

import java.io.ByteArrayOutputStream;
import java.nio.file.Path;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ResumeServiceTest {

    @Mock
    private ResumeRepository resumeRepository;

    @Mock
    private UserRepository userRepository;

    @TempDir
    Path tempDir;

    private ResumeService resumeService;
    private User owner;

    @BeforeEach
    void setUp() {
        FileStorageService storageService = new LocalFileStorageService(tempDir.toString());
        resumeService = new ResumeService(
                resumeRepository,
                userRepository,
                storageService,
                new PdfTextExtractor(),
                new SkillExtractor(),
                new ResumeMapper()
        );
        owner = new User();
        owner.setId(1L);
        owner.setFullName("Raja");
        owner.setEmail("raja@example.com");
        owner.setRole(Role.CANDIDATE);
    }

    @Test
    void upload_validPdfExtractsTextAndSkills() throws Exception {
        when(userRepository.findById(1L)).thenReturn(Optional.of(owner));
        when(resumeRepository.save(any(Resume.class))).thenAnswer(invocation -> {
            Resume saved = invocation.getArgument(0);
            saved.setId(100L);
            return saved;
        });

        byte[] pdfBytes = createPdfBytes("Senior Java and Spring Boot developer with MySQL and Docker");
        MockMultipartFile file = new MockMultipartFile("file", "resume.pdf", "application/pdf", pdfBytes);

        ResumeResponse response = resumeService.upload(1L, file);

        assertThat(response.id()).isEqualTo(100L);
        assertThat(response.processingStatus()).isEqualTo(ProcessingStatus.COMPLETED);
        assertThat(response.parsedSkills()).contains("Java", "Spring Boot", "MySQL", "Docker");
    }

    @Test
    void upload_rejectsNonPdfContent() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(owner));
        MockMultipartFile file = new MockMultipartFile("file", "fake.pdf", "application/pdf", "not a pdf".getBytes());

        assertThatThrownBy(() -> resumeService.upload(1L, file))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("PDF");
    }

    @Test
    void upload_rejectsOversizedFile() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(owner));
        byte[] oversized = new byte[5 * 1024 * 1024 + 10];
        oversized[0] = '%';
        oversized[1] = 'P';
        oversized[2] = 'D';
        oversized[3] = 'F';
        oversized[4] = '-';
        MockMultipartFile file = new MockMultipartFile("file", "big.pdf", "application/pdf", oversized);

        assertThatThrownBy(() -> resumeService.upload(1L, file))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("5 MB");
    }

    @Test
    void getById_throwsAccessDeniedForNonOwner() {
        User other = new User();
        other.setId(2L);
        Resume resume = new Resume();
        resume.setId(50L);
        resume.setUser(other);

        when(resumeRepository.findById(50L)).thenReturn(Optional.of(resume));

        assertThatThrownBy(() -> resumeService.getById(1L, 50L))
                .isInstanceOf(AccessDeniedException.class);
    }

    private byte[] createPdfBytes(String text) throws Exception {
        try (PDDocument doc = new PDDocument(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            PDPage page = new PDPage();
            doc.addPage(page);
            try (PDPageContentStream cs = new PDPageContentStream(doc, page)) {
                cs.beginText();
                cs.setFont(new PDType1Font(Standard14Fonts.FontName.HELVETICA), 12);
                cs.newLineAtOffset(50, 700);
                cs.showText(text);
                cs.endText();
            }
            doc.save(out);
            return out.toByteArray();
        }
    }
}
