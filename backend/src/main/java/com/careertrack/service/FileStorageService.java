package com.careertrack.service;

import org.springframework.web.multipart.MultipartFile;

import java.nio.file.Path;

public interface FileStorageService {
    StoredFile storePdf(MultipartFile file);
    void delete(String storedFilename);
    Path loadPath(String storedFilename);

    record StoredFile(String originalFilename, String storedFilename, String filePath) {
    }
}
