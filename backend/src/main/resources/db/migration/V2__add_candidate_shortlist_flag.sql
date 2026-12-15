ALTER TABLE candidate_job_matches
    ADD COLUMN shortlisted BOOLEAN NOT NULL DEFAULT FALSE AFTER missing_keywords;
