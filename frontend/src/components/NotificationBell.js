import React, { useState, useEffect, useRef } from "react";
import { Bell, Check, ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";
import NotificationService from "../services/notification.service";

export default function NotificationBell({ user, isEmployer }) {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const bellRef = useRef();

  useEffect(() => {
    if (user) {
      fetchUnreadCount();
      // Fetch notifications every 30 seconds for real-time feel
      const interval = setInterval(fetchUnreadCount, 30000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const fetchUnreadCount = async () => {
    try {
      const { count } = await NotificationService.getUnreadCount();
      setUnreadCount(count);
    } catch (err) {
      console.error("Failed to fetch unread count", err);
    }
  };

  const fetchNotifications = async () => {
    try {
      const data = await NotificationService.getNotifications();
      setNotifications(data);
    } catch (err) {
      console.error("Failed to fetch notifications", err);
    }
  };

  const handleBellClick = () => {
    if (!isOpen) {
      fetchNotifications();
    }
    setIsOpen(!isOpen);
  };

  const markAsRead = async (id, e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await NotificationService.markAsRead(id);
      setNotifications(
        notifications.map((n) => (n._id === id ? { ...n, read: true } : n)),
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      console.error("Failed to mark notification as read", err);
    }
  };

  const markAllAsRead = async () => {
    try {
      await NotificationService.markAllAsRead();
      setNotifications(notifications.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error("Failed to mark all as read", err);
    }
  };

  useEffect(() => {
    function handleClickOutside(e) {
      if (bellRef.current && !bellRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const themeClass = isEmployer
    ? "bg-[#1e1040] border-purple-800/40 text-purple-100"
    : "bg-white border-gray-100 text-gray-900";

  return (
    <div className="relative" ref={bellRef}>
      <button
        onClick={handleBellClick}
        className={`relative p-2 rounded-xl transition-all ${
          isEmployer
            ? "hover:bg-purple-900/40 text-purple-300"
            : "hover:bg-gray-100 text-gray-600"
        }`}
      >
        <Bell size={22} />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 w-5 h-5 bg-red-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full border-2 border-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div
          className={`absolute right-0 mt-3 w-80 max-h-[450px] overflow-hidden rounded-2xl shadow-2xl border z-50 animate-in fade-in slide-in-from-top-2 duration-200 ${themeClass}`}
        >
          <div
            className={`p-4 border-b flex justify-between items-center ${
              isEmployer
                ? "border-purple-800/30 bg-purple-950/50"
                : "bg-gray-50"
            }`}
          >
            <h3 className="font-bold">Notifications</h3>
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="text-xs font-semibold text-blue-500 hover:text-blue-600"
              >
                Mark all read
              </button>
            )}
          </div>

          <div className="overflow-y-auto max-h-[380px]">
            {notifications.length === 0 ? (
              <div className="p-8 text-center text-sm text-gray-500">
                No notifications yet
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n._id}
                  className={`p-4 border-b last:border-0 transition-colors relative flex gap-3 ${
                    !n.read
                      ? isEmployer
                        ? "bg-purple-900/20"
                        : "bg-blue-50/50"
                      : ""
                  } ${
                    isEmployer
                      ? "border-purple-800/20 hover:bg-purple-900/40"
                      : "border-gray-50 hover:bg-gray-50"
                  }`}
                >
                  <div className="flex-1">
                    <p className={`text-sm ${!n.read ? "font-semibold" : ""}`}>
                      {n.message}
                    </p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-[10px] text-gray-500">
                        {new Date(n.createdAt).toLocaleDateString()}
                      </span>
                      {n.link && (
                        <Link
                          to={n.link}
                          onClick={() => setIsOpen(false)}
                          className="text-[10px] font-bold text-blue-500 flex items-center gap-0.5 hover:underline"
                        >
                          View <ExternalLink size={10} />
                        </Link>
                      )}
                    </div>
                  </div>
                  {!n.read && (
                    <button
                      onClick={(e) => markAsRead(n._id, e)}
                      title="Mark as read"
                      className={`h-6 w-6 rounded-full flex items-center justify-center transition-colors ${
                        isEmployer
                          ? "hover:bg-purple-700/50 text-purple-400"
                          : "hover:bg-blue-100 text-blue-500"
                      }`}
                    >
                      <Check size={14} />
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
