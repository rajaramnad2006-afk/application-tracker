package com.careertrack.ai;

import com.careertrack.dto.ai.ResumeMatchResponse;

public interface AiResumeAnalyzerProvider {
    ResumeMatchResponse analyze(String resumeText, String jobDescription);
}
