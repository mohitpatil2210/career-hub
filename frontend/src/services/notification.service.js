import API from "./api";

const getNotifications = async () => {
  const response = await API.get("/notifications");
  return response.data;
};

const getUnreadCount = async () => {
  const response = await API.get("/notifications/unread-count");
  return response.data;
};

const markAsRead = async (id) => {
  const response = await API.put(`/notifications/${id}/read`);
  return response.data;
};

const markAllAsRead = async () => {
  const response = await API.put("/notifications/read-all");
  return response.data;
};

const NotificationService = {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
};

export default NotificationService;
