const express = require("express");

const {
    applyForJob,
    getMyApplications,
    getAllApplications,
    updateApplicationStatus
} = require("../controllers/applicationController");

const {
    viewCandidateResume,
    downloadCandidateResume
} = require("../controllers/resumeController");

const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

// Apply for a Job (Candidate only)
router.post(
    "/:jobId/apply",
    protect,
    authorize("candidate"),
    applyForJob
);

// Get My Applications (Candidate only)
router.get(
    "/my-applications",
    protect,
    authorize("candidate"),
    getMyApplications
);

// View Candidate Resume (Admin and Recruiter)
router.get(
    "/:applicationId/resume/view",
    protect,
    authorize("admin", "recruiter"),
    viewCandidateResume
);

// Download Candidate Resume (Admin and Recruiter)
router.get(
    "/:applicationId/resume/download",
    protect,
    authorize("admin", "recruiter"),
    downloadCandidateResume
);

// Get All Applications (Admin and Recruiter)
router.get(
    "/",
    protect,
    authorize("admin", "recruiter"),
    getAllApplications
);

// Update Application Status (Admin and Recruiter)
router.put(
    "/:id/status",
    protect,
    authorize("admin", "recruiter"),
    updateApplicationStatus
);

module.exports = router;