const express = require("express");
const router = express.Router();

const {
  createPreOnboarding,
  getRecruiterOnboarding,
  getCandidateOnboarding,
  updateDocumentStatus,
} = require("../controllers/preOnboardingController");

const { protect, authorize } = require("../middleware/authMiddleware");

// Recruiter creates onboarding record for an accepted offer
router.post(
  "/",
  protect,
  authorize("admin", "recruiter"),
  createPreOnboarding
);

// Recruiter views onboarding records
router.get(
  "/recruiter",
  protect,
  authorize("admin", "recruiter"),
  getRecruiterOnboarding
);

// Candidate views own onboarding records
router.get(
  "/candidate",
  protect,
  authorize("candidate"),
  getCandidateOnboarding
);

// Candidate submits documents; recruiter verifies/rejects them
router.put(
  "/:id/document",
  protect,
  authorize("admin", "recruiter", "candidate"),
  updateDocumentStatus
);

module.exports = router;