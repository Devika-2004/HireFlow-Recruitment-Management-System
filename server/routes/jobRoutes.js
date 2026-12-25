const express = require("express");

const {
    createJob,
    getJobs,
    getMyJobs,
    updateJob,
    deleteJob
} = require("../controllers/jobController");

const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

// Get jobs posted by logged-in recruiter
router.get(
    "/my-jobs",
    protect,
    authorize("recruiter"),
    getMyJobs
);

// Get all available jobs
router.get("/", getJobs);

// Create job
router.post(
    "/",
    protect,
    authorize("admin", "recruiter"),
    createJob
);

// Update job
router.put(
    "/:id",
    protect,
    authorize("admin", "recruiter"),
    updateJob
);

// Delete job
router.delete(
    "/:id",
    protect,
    authorize("admin", "recruiter"),
    deleteJob
);

module.exports = router;