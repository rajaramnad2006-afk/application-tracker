package com.careertrack.repository;

import com.careertrack.entity.CandidateJobMatch;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CandidateJobMatchRepository extends JpaRepository<CandidateJobMatch, Long> {
    Page<CandidateJobMatch> findByJobIdOrderByMatchScoreDesc(Long jobId, Pageable pageable);
    Optional<CandidateJobMatch> findByJobIdAndCandidateId(Long jobId, Long candidateId);
}
