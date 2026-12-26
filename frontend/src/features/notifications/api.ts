import API from "../../lib/api";

export const getNotifications = () => API.get("/notifications");
export const markAsRead = (id: string) => API.patch(`/notifications/${id}/read`);
export const deleteNotification = (id: string) => API.delete(`/notifications/${id}`);
