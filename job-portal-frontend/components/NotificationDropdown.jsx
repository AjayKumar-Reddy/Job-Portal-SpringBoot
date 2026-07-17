'use client';

import { useState, useEffect, useRef } from 'react';
import { Bell, CheckCheck, Trash2, Calendar } from 'lucide-react';
import api from '@/api/axios';
import { useAuth } from '@/context/AuthContext';

export default function NotificationDropdown() {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const dropdownRef = useRef(null);

  // Fetch notifications & unread count
  const fetchNotifications = async () => {
    if (!user) return;
    try {
      const listRes = await api.get('/notifications');
      setNotifications(listRes.data || []);
      
      const countRes = await api.get('/notifications/unread-count');
      setUnreadCount(countRes.data || 0);
    } catch (err) {
      console.error('Error fetching notifications:', err);
    }
  };

  useEffect(() => {
    if (user) {
      fetchNotifications();
      // Poll notifications every 8 seconds for dynamic updates
      const interval = setInterval(fetchNotifications, 8000);
      return () => clearInterval(interval);
    }
  }, [user]);

  // Handle click outside to close dropdown
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMarkAsRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      // Update state locally
      setNotifications(prev =>
        prev.map(n => n.id === id ? { ...n, read: true } : n)
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (err) {
      console.error('Failed to mark notification as read:', err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error('Failed to mark all as read:', err);
    }
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation(); // Prevent trigger of markAsRead click event
    try {
      await api.delete(`/notifications/${id}`);
      const deletedNotif = notifications.find(n => n.id === id);
      if (deletedNotif && !deletedNotif.read) {
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
      setNotifications(prev => prev.filter(n => n.id !== id));
    } catch (err) {
      console.error('Failed to delete notification:', err);
    }
  };

  const formatTime = (dateString) => {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffMs = now - date;
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMins / 60);
      const diffDays = Math.floor(diffHours / 24);

      if (diffMins < 1) return 'Just now';
      if (diffMins < 60) return `${diffMins}m ago`;
      if (diffHours < 24) return `${diffHours}h ago`;
      return `${diffDays}d ago`;
    } catch (e) {
      return '';
    }
  };

  if (!user) return null;

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell Trigger Button */}
      <button
        onClick={() => {
          setIsOpen(!isOpen);
          if (!isOpen) {
            fetchNotifications(); // Fetch fresh data on open
          }
        }}
        className="relative p-2 rounded-full text-slate-400 hover:bg-white/5 hover:text-white transition-colors focus:outline-none"
        title="Notifications"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 inline-flex items-center justify-center px-1.5 py-0.5 text-[9px] font-bold leading-none text-white transform translate-x-1/3 -translate-y-1/3 bg-rose-500 rounded-full animate-pulse">
            {unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div 
          className="absolute right-0 mt-2 w-80 rounded-2xl shadow-2xl border border-white/10 z-50 overflow-hidden animate-in fade-in slide-in-from-top-3 duration-200"
          style={{ background: 'rgba(9, 13, 26, 0.95)', backdropFilter: 'blur(30px)', WebkitBackdropFilter: 'blur(30px)' }}
        >
          {/* Header */}
          <div className="flex justify-between items-center px-4 py-3 border-b border-white/10 bg-white/2">
            <span className="font-semibold text-sm text-slate-200">Notifications</span>
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllAsRead}
                className="flex items-center text-xs text-[var(--color-accent-indigo-light)] hover:text-white font-medium transition-colors"
              >
                <CheckCheck className="h-4 w-4 mr-1" />
                Mark all read
              </button>
            )}
          </div>

          {/* List Content */}
          <div className="max-h-80 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-slate-500">
                <Bell className="h-8 w-8 mb-2 opacity-30" />
                <p className="text-xs">No notifications yet</p>
              </div>
            ) : (
              <div className="divide-y divide-white/5">
                {notifications.map((notification) => (
                  <div
                    key={notification.id}
                    onClick={() => !notification.read && handleMarkAsRead(notification.id)}
                    className={`p-4 transition-colors duration-150 text-left relative group ${
                      notification.read 
                        ? 'hover:bg-white/2 cursor-pointer' 
                        : 'bg-white/5 hover:bg-white/10 cursor-pointer border-l-2 border-[var(--color-accent-indigo)]'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-1">
                      <p className={`text-xs font-semibold pr-8 ${notification.read ? 'text-slate-300' : 'text-white font-bold'}`}>
                        {notification.title}
                      </p>
                      <div className="flex items-center space-x-1.5 whitespace-nowrap">
                        <span className="text-[10px] text-slate-500">
                          {formatTime(notification.createdAt)}
                        </span>
                        <button
                          onClick={(e) => handleDelete(e, notification.id)}
                          className="p-1 rounded text-slate-500 hover:text-red-400 hover:bg-white/10 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                          title="Delete notification"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-slate-400 leading-snug">
                      {notification.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
