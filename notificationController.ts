import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import { dataStore } from '../services/dataStore.js';

export async function getNotifications(req: AuthRequest, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required.' });
    }

    const notifications = await dataStore.getNotifications(req.user.id);
    const unreadCount = notifications.filter((n) => !n.read).length;

    return res.json({
      notifications,
      unreadCount,
    });
  } catch (error: any) {
    return res.status(500).json({ message: 'Error fetching notifications.', error: error.message });
  }
}

export async function markAsRead(req: AuthRequest, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required.' });
    }

    const { id } = req.params;
    const updated = await dataStore.markNotificationRead(id, req.user.id);

    return res.json({ success: true, notification: updated });
  } catch (error: any) {
    return res.status(500).json({ message: 'Error updating notification.', error: error.message });
  }
}

export async function markAllAsRead(req: AuthRequest, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required.' });
    }

    await dataStore.markAllNotificationsRead(req.user.id);
    return res.json({ success: true, message: 'All notifications marked as read.' });
  } catch (error: any) {
    return res.status(500).json({ message: 'Error updating notifications.', error: error.message });
  }
}
