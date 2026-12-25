const express = require("express");
const router = express.Router();

const {
  createOffer,
  getRecruiterOffers,
  getCandidateOffers,
  respondToOffer,
} = require("../controllers/offerController");

const { protect, authorize } = require("../middleware/authMiddleware");

// Recruiter: Create a new offer
router.post(
  "/",
  protect,
  authorize("admin", "recruiter"),
  createOffer
);

// Recruiter: Get all their offers
router.get(
  "/recruiter",
  protect,
  authorize("admin", "recruiter"),
  getRecruiterOffers
);

// Candidate: Get their offers
router.get(
  "/candidate",
  protect,
  authorize("candidate"),
  getCandidateOffers
);

// Candidate: Accept or reject an offer
router.put(
  "/:id/respond",
  protect,
  authorize("candidate"),
  respondToOffer
);

module.exports = router;