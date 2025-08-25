import { useState, useEffect, useCallback } from 'react';
import { usePlatformAuth } from '@/hooks/authentication/usePlatformAuth';

export interface Notification {
  id: string;
  type: 'payment' | 'tenant' | 'subscription' | 'system' | 'approval';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  action_url?: string;
  priority: 'low' | 'medium' | 'high';
}

interface NotificationSettings {
  email_notifications: boolean;
  push_notifications: boolean;
  payment_alerts: boolean;
  tenant_alerts: boolean;
  subscription_alerts: boolean;
  system_alerts: boolean;
}

export const usePlatformNotifications = () => {
  const { getAuthHeaders } = usePlatformAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [settings, setSettings] = useState<NotificationSettings>({
    email_notifications: true,
    push_notifications: true,
    payment_alerts: true,
    tenant_alerts: true,
    subscription_alerts: true,
    system_alerts: true,
  });

  const fetchNotifications = useCallback(async () => {
    try {
      const headers = getAuthHeaders();
      const response = await fetch('/api/platform/notifications/', {
        headers,
      });
      
      if (response.ok) {
        const data = await response.json();
        setNotifications(data.notifications);
        setUnreadCount(data.unread_count);
      }
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
    }
  }, [getAuthHeaders]);

  const markAsRead = useCallback(async (notificationId: string) => {
    try {
      const headers = getAuthHeaders();
      const response = await fetch(`/api/platform/notifications/${notificationId}/read/`, {
        method: 'POST',
        headers,
      });
      
      if (response.ok) {
        setNotifications(prev => 
          prev.map(notification => 
            notification.id === notificationId 
              ? { ...notification, read: true }
              : notification
          )
        );
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    }
  }, [getAuthHeaders]);

  const markAllAsRead = useCallback(async () => {
    try {
      const headers = getAuthHeaders();
      const response = await fetch('/api/platform/notifications/mark-all-read/', {
        method: 'POST',
        headers,
      });
      
      if (response.ok) {
        setNotifications(prev => prev.map(notification => ({ ...notification, read: true })));
        setUnreadCount(0);
      }
    } catch (error) {
      console.error('Failed to mark all notifications as read:', error);
    }
  }, [getAuthHeaders]);

  const deleteNotification = useCallback(async (notificationId: string) => {
    try {
      const headers = getAuthHeaders();
      const response = await fetch(`/api/platform/notifications/${notificationId}/`, {
        method: 'DELETE',
        headers,
      });
      
      if (response.ok) {
        setNotifications(prev => prev.filter(notification => notification.id !== notificationId));
        setUnreadCount(prev => {
          const notification = notifications.find(n => n.id === notificationId);
          return notification && !notification.read ? Math.max(0, prev - 1) : prev;
        });
      }
    } catch (error) {
      console.error('Failed to delete notification:', error);
    }
  }, [getAuthHeaders, notifications]);

  const updateSettings = useCallback(async (newSettings: Partial<NotificationSettings>) => {
    try {
      const headers = getAuthHeaders();
      const response = await fetch('/api/platform/notifications/settings/', {
        method: 'PUT',
        headers: {
          ...headers,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newSettings),
      });
      
      if (response.ok) {
        setSettings(prev => ({ ...prev, ...newSettings }));
      }
    } catch (error) {
      console.error('Failed to update notification settings:', error);
    }
  }, [getAuthHeaders]);

  const addNotification = useCallback((notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => {
    const newNotification: Notification = {
      ...notification,
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      read: false,
    };
    
    setNotifications(prev => [newNotification, ...prev]);
    setUnreadCount(prev => prev + 1);
  }, []);

  // Poll for new notifications every 30 seconds
  useEffect(() => {
    fetchNotifications();
    
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  return {
    notifications,
    unreadCount,
    settings,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    updateSettings,
    addNotification,
  };
}; 