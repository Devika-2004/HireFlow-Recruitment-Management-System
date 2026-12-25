const Notification = require("../models/Notification");

const createNotification = async ({
  recipient,
  sender = null,
  title,
  message,
  type = "System",
  relatedId = null,
}) => {
  try {
    if (!recipient || !title || !message) {
      console.error("Notification requires recipient, title and message.");
      return null;
    }

    const notification = await Notification.create({
      recipient,
      sender,
      title,
      message,
      type,
      relatedId,
    });

    return notification;
  } catch (error) {
    console.error("Notification creation failed:", error.message);
    return null;
  }
};

module.exports = createNotification;