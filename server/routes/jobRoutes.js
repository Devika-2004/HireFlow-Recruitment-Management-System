const express = require("express");

const {
    createJob,
    getJobs,
    updateJob,
    deleteJob
} = require("../controllers/jobController");

const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

// Get all available jobs
router.get("/", getJobs);

// Create job (Admin and Recruiter only)
router.post(
    "/",
    protect,
    authorize("admin", "recruiter"),
    createJob
);

// Update job (Admin and Recruiter only)
router.put(
    "/:id",
    protect,
    authorize("admin", "recruiter"),
    updateJob
);

// Delete job (Admin and Recruiter only)
router.delete(
    "/:id",
    protect,
    authorize("admin", "recruiter"),
    deleteJob
);

module.exports = router;