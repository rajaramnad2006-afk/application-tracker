package com.careertrack.service;

import com.careertrack.dto.PagedResponse;
import com.careertrack.dto.job.CandidateMatchResponse;
import com.careertrack.dto.job.CreateJobRequest;
import com.careertrack.dto.job.JobResponse;
import com.careertrack.dto.job.UpdateJobRequest;
import com.careertrack.entity.CandidateJobMatch;
import com.careertrack.entity.Job;
import com.careertrack.entity.JobStatus;
import com.careertrack.entity.User;
import com.careertrack.exception.ResourceNotFoundException;
import com.careertrack.repository.CandidateJobMatchRepository;
import com.careertrack.repository.JobRepository;
import com.careertrack.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.List;

@Service
public class RecruiterJobService {

    private final JobRepository jobRepository;
    private final CandidateJobMatchRepository matchRepository;
    private final UserRepository userRepository;

    public RecruiterJobService(
            JobRepository jobRepository,
            CandidateJobMatchRepository matchRepository,
            UserRepository userRepository
    ) {
        this.jobRepository = jobRepository;
        this.matchRepository = matchRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public JobResponse create(Long recruiterId, CreateJobRequest request) {
        User recruiter = userRepository.findById(recruiterId)
                .orElseThrow(() -> new ResourceNotFoundException("Recruiter not found"));

        Job job = new Job();
        job.setRecruiter(recruiter);
        job.setTitle(request.title().trim());
        job.setCompany(request.company().trim());
        job.setDescription(request.description().trim());
        job.setLocation(request.location());
        job.setEmploymentType(request.employmentType());
        job.setSalaryRange(request.salaryRange());
        job.setRequiredSkills(request.requiredSkills());
        job.setExperienceLevel(request.experienceLevel());
        job.setStatus(JobStatus.OPEN);

        return JobResponse.from(jobRepository.save(job));
    }

    @Transactional(readOnly = true)
    public PagedResponse<JobResponse> list(Long recruiterId, int page, int size) {
        Page<JobResponse> mapped = jobRepository
                .findByRecruiterId(recruiterId, PageRequest.of(Math.max(0, page), Math.min(Math.max(1, size), 100), Sort.by(Sort.Direction.DESC, "createdAt")))
                .map(JobResponse::from);
        return PagedResponse.from(mapped);
    }

    @Transactional(readOnly = true)
    public JobResponse getById(Long recruiterId, Long jobId) {
        return JobResponse.from(findOwnedJob(recruiterId, jobId));
    }

    @Transactional
    public JobResponse update(Long recruiterId, Long jobId, UpdateJobRequest request) {
        Job job = findOwnedJob(recruiterId, jobId);
        job.setTitle(request.title().trim());
        job.setCompany(request.company().trim());
        job.setDescription(request.description().trim());
        job.setLocation(request.location());
        job.setEmploymentType(request.employmentType());
        job.setSalaryRange(request.salaryRange());
        job.setRequiredSkills(request.requiredSkills());
        job.setExperienceLevel(request.experienceLevel());
        job.setStatus(request.status());
        return JobResponse.from(jobRepository.save(job));
    }

    @Transactional
    public void delete(Long recruiterId, Long jobId) {
        jobRepository.delete(findOwnedJob(recruiterId, jobId));
    }

    @Transactional(readOnly = true)
    public PagedResponse<CandidateMatchResponse> getCandidates(Long recruiterId, Long jobId, int page, int size) {
        findOwnedJob(recruiterId, jobId);
        Page<CandidateMatchResponse> mapped = matchRepository
                .findByJobIdOrderByMatchScoreDesc(jobId, PageRequest.of(Math.max(0, page), Math.min(Math.max(1, size), 100)))
                .map(this::toAnonymizedCandidateResponse);
        return PagedResponse.from(mapped);
    }

    @Transactional
    public CandidateMatchResponse shortlistCandidate(Long recruiterId, Long jobId, Long candidateId) {
        findOwnedJob(recruiterId, jobId);
        CandidateJobMatch match = matchRepository.findByJobIdAndCandidateId(jobId, candidateId)
                .orElseThrow(() -> new ResourceNotFoundException("Candidate match not found for this job"));
        match.setShortlisted(true);
        return toAnonymizedCandidateResponse(matchRepository.save(match));
    }

    private Job findOwnedJob(Long recruiterId, Long jobId) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found"));
        if (!job.getRecruiter().getId().equals(recruiterId)) {
            throw new AccessDeniedException("You do not have permission to access this job");
        }
        return job;
    }

    private CandidateMatchResponse toAnonymizedCandidateResponse(CandidateJobMatch match) {
        Long candidateId = match.getCandidate().getId();
        return new CandidateMatchResponse(
                candidateId,
                "Candidate #" + candidateId,
                match.getMatchScore(),
                splitCsv(match.getMatchedSkills()),
                splitCsv(match.getMissingKeywords()),
                match.isShortlisted(),
                match.getAnalyzedAt()
        );
    }

    private List<String> splitCsv(String raw) {
        if (raw == null || raw.isBlank()) {
            return List.of();
        }
        return Arrays.stream(raw.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .toList();
    }
}
