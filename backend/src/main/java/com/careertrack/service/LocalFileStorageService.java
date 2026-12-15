package com.careertrack.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

@Service
public class LocalFileStorageService implements FileStorageService {

    private static final long MAX_FILE_SIZE_BYTES = 5L * 1024 * 1024;
    private static final byte[] PDF_MAGIC = "%PDF-".getBytes(StandardCharsets.US_ASCII);

    private final Path uploadRoot;

    public LocalFileStorageService(@Value("${app.storage.upload-dir:./uploads/resumes}") String uploadDir) {
        this.uploadRoot = Paths.get(uploadDir).toAbsolutePath().normalize();
        try {
            Files.createDirectories(this.uploadRoot);
        } catch (IOException e) {
            throw new IllegalStateException("Could not initialize resume upload directory", e);
        }
    }

    @Override
    public StoredFile storePdf(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Resume file must not be empty");
        }
        if (file.getSize() > MAX_FILE_SIZE_BYTES) {
            throw new IllegalArgumentException("Resume file size exceeds the 5 MB limit");
        }
        validatePdfMagicBytes(file);

        String originalFilename = sanitizeOriginalFilename(file.getOriginalFilename());
        String storedFilename = UUID.randomUUID() + ".pdf";
        Path target = loadPath(storedFilename);

        try (InputStream in = file.getInputStream()) {
            Files.copy(in, target, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException e) {
            throw new IllegalStateException("Failed to store resume file", e);
        }

        return new StoredFile(originalFilename, storedFilename, target.toString());
    }

    @Override
    public void delete(String storedFilename) {
        if (storedFilename == null || storedFilename.isBlank()) {
            return;
        }
        try {
            Files.deleteIfExists(loadPath(storedFilename));
        } catch (IOException e) {
            throw new IllegalStateException("Failed to delete stored resume file", e);
        }
    }

    @Override
    public Path loadPath(String storedFilename) {
        Path resolved = uploadRoot.resolve(storedFilename).normalize();
        if (!resolved.startsWith(uploadRoot)) {
            throw new IllegalArgumentException("Invalid file path");
        }
        return resolved;
    }

    private void validatePdfMagicBytes(MultipartFile file) {
        byte[] header = new byte[PDF_MAGIC.length];
        try (InputStream in = file.getInputStream()) {
            int read = in.read(header);
            if (read < PDF_MAGIC.length) {
                throw new IllegalArgumentException("Invalid PDF file");
            }
            for (int i = 0; i < PDF_MAGIC.length; i++) {
                if (header[i] != PDF_MAGIC[i]) {
                    throw new IllegalArgumentException("Only valid PDF files are accepted");
                }
            }
        } catch (IOException e) {
            throw new IllegalArgumentException("Unable to read uploaded file", e);
        }
    }

    private String sanitizeOriginalFilename(String rawFilename) {
        if (rawFilename == null || rawFilename.isBlank()) {
            return "resume.pdf";
        }
        String baseName = Paths.get(rawFilename).getFileName().toString().trim();
        return baseName.isEmpty() ? "resume.pdf" : baseName;
    }
}
