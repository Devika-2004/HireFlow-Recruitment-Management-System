const express = require("express");
const router = express.Router();

const { protect, authorize } = require("../middleware/authMiddleware");

const {
    getAdminStats,
    getAllUsers,
    updateUserStatus,
    getRecentActivities
} = require("../controllers/adminController");

router.get("/stats", protect, authorize("admin"), getAdminStats);

router.get("/recent-activities", protect, authorize("admin"), getRecentActivities);

router.get("/users", protect, authorize("admin"), getAllUsers);

router.patch("/users/:userId/status", protect, authorize("admin"), updateUserStatus);

module.exports = router;