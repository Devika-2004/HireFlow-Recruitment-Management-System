const express = require("express");
const router = express.Router();

const {
    scheduleInterview,
    getAllInterviews,
    getMyInterviews,
    submitFeedback,
    updateInterview,
    cancelInterview,
    getCandidateInterviews
} = require("../controllers/interviewController");

const { protect, authorize } = require("../middleware/authMiddleware");

// Schedule Interview
router.post(
    "/",
    protect,
    authorize("admin", "recruiter"),
    scheduleInterview
);

// Get All Interviews
router.get(
    "/",
    protect,
    authorize("admin", "recruiter"),
    getAllInterviews
);

// Get My Assigned Interviews
router.get(
    "/my-interviews",
    protect,
    authorize("interviewer"),
    getMyInterviews
);
// Get Candidate Interviews
router.get(
    "/candidate-interviews",
    protect,
    authorize("candidate"),
    getCandidateInterviews
);
// Update Interview
router.put(
    "/:id",
    protect,
    authorize("admin", "recruiter"),
    updateInterview
);

// Cancel Interview
router.put(
    "/:id/cancel",
    protect,
    authorize("admin", "recruiter"),
    cancelInterview
);

// Submit Interview Feedback
router.put(
    "/:id/feedback",
    protect,
    authorize("interviewer"),
    submitFeedback
);

module.exports = router;