package com.careertrack.repository;

import com.careertrack.entity.AiAnalysisHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AiAnalysisHistoryRepository extends JpaRepository<AiAnalysisHistory, Long> {
    List<AiAnalysisHistory> findByUserIdOrderByCreatedAtDesc(Long userId);
}
