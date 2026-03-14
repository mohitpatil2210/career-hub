const Notification = require("../models/Notification");
const User = require("../models/User");

const createNotification = async (
  recipientId,
  type,
  message,
  senderId = null,
  link = null,
) => {
  try {
    const notification = await Notification.create({
      recipient: recipientId,
      sender: senderId,
      type,
      message,
      link,
    });
    return notification;
  } catch (error) {
    console.error("Error creating notification:", error);
    // Log error but don't break main process
    return null;
  }
};

const notifyAdmin = async (type, message, senderId = null, link = null) => {
  try {
    // Notify all admins (though we likely have one)
    const admins = await User.find({ role: "admin" });
    for (const admin of admins) {
      await createNotification(admin._id, type, message, senderId, link);
    }
  } catch (error) {
    console.error("Error notifying admin:", error);
  }
};

module.exports = {
  createNotification,
  notifyAdmin,
};
