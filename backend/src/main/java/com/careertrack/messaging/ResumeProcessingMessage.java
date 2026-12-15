package com.careertrack.messaging;

public record ResumeProcessingMessage(Long resumeId, String storedFilename) {
}
