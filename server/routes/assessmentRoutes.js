const express = require("express");
const router = express.Router();

const {
    createAssessment,
    getAssessments,
    updateAssessmentResult,
    getMyAssessments,
    submitAssessment
} = require("../controllers/assessmentController");

const { protect, authorize } = require("../middleware/authMiddleware");

// Create Assessment
router.post(
    "/",
    protect,
    authorize("admin", "recruiter"),
    createAssessment
);

// Get My Assessments (Candidate)
router.get(
    "/my-assessments",
    protect,
    authorize("candidate"),
    getMyAssessments
);

// Get All Assessments (Admin / Recruiter)
router.get(
    "/",
    protect,
    authorize("admin", "recruiter"),
    getAssessments
);
// Submit Assessment (Candidate)
router.post(
    "/:id/submit",
    protect,
    authorize("candidate"),
    submitAssessment
);

// Update Assessment Result
router.put(
    "/:id/result",
    protect,
    authorize("admin", "recruiter"),
    updateAssessmentResult
);

module.exports = router;