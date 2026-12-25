const express = require("express");
const router = express.Router();

const {
  getNotifications,
  markAsRead,
  markAllAsRead,
} = require("../controllers/notificationController");

const { protect } = require("../middleware/authMiddleware");

// Get all notifications of logged-in user
router.get("/", protect, getNotifications);

// Mark all notifications as read
router.put("/read-all", protect, markAllAsRead);

// Mark a specific notification as read
router.put("/:id/read", protect, markAsRead);

module.exports = router;