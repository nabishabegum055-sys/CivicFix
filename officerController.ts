import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import { dataStore } from '../services/dataStore.js';

export async function getOfficerIssues(req: AuthRequest, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required.' });
    }

    const { status } = req.query;

    // Get issues assigned to this officer OR to their department
    let filters: any = {};
    if (status && status !== 'All') {
      filters.status = status;
    }

    const allIssues = await dataStore.getIssues({ ...filters, limit: 100 });
    const officerIssues = allIssues.issues.filter(
      (i: any) =>
        String(i.assignedOfficer) === req.user?.id ||
        (req.user?.department && i.assignedDepartment === req.user.department)
    );

    return res.json({
      issues: officerIssues,
      total: officerIssues.length,
      assignedCount: officerIssues.filter((i) => i.status === 'Assigned').length,
      inProgressCount: officerIssues.filter((i) => i.status === 'In Progress').length,
      resolvedCount: officerIssues.filter((i) => i.status === 'Resolved').length,
    });
  } catch (error: any) {
    console.error('getOfficerIssues error:', error);
    return res.status(500).json({ message: 'Error retrieving officer tasks.', error: error.message });
  }
}

export async function startWork(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;
    const { progressNotes } = req.body;

    const updated = await dataStore.updateIssue(
      id,
      {
        status: 'In Progress',
        assignedOfficer: req.user?.id,
        adminNotes: progressNotes || 'Officer accepted task and commenced field repair.',
      },
      req.user
    );

    if (!updated) {
      return res.status(404).json({ message: 'Issue not found.' });
    }

    return res.json({ message: 'Task marked In Progress.', issue: updated });
  } catch (error: any) {
    return res.status(500).json({ message: 'Error updating task.', error: error.message });
  }
}

export async function submitResolution(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;
    const { resolutionNotes, resolutionImages } = req.body;

    if (!resolutionNotes || !resolutionNotes.trim()) {
      return res.status(400).json({ message: 'Resolution notes are required.' });
    }

    const defaultImages = [
      'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=800&q=80',
    ];

    const updated = await dataStore.updateIssue(
      id,
      {
        status: 'Resolved',
        resolution: {
          resolvedAt: new Date(),
          resolvedBy: req.user?.id,
          department: req.user?.department || 'Field Operations Division',
          resolutionNotes: resolutionNotes.trim(),
          resolutionImages: (resolutionImages && resolutionImages.length > 0) ? resolutionImages : defaultImages,
        },
      },
      req.user
    );

    if (!updated) {
      return res.status(404).json({ message: 'Issue not found.' });
    }

    return res.json({
      message: 'Resolution submitted successfully. Citizen notified with before/after evidence.',
      issue: updated,
    });
  } catch (error: any) {
    console.error('submitResolution error:', error);
    return res.status(500).json({ message: 'Error submitting resolution.', error: error.message });
  }
}
