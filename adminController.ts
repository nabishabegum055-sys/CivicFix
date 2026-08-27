import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import { dataStore } from '../services/dataStore.js';

export async function getAdminAnalytics(req: AuthRequest, res: Response) {
  try {
    const analytics = await dataStore.getAdminAnalytics();
    return res.json(analytics);
  } catch (error: any) {
    console.error('getAdminAnalytics error:', error);
    return res.status(500).json({ message: 'Error retrieving analytics.', error: error.message });
  }
}

export async function verifyIssue(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;
    const { priority, priorityScore, adminNotes } = req.body;

    const updated = await dataStore.updateIssue(
      id,
      {
        status: 'Verified',
        priority: priority || 'Medium',
        priorityScore: priorityScore || 60,
        adminNotes: adminNotes || 'Complaint verified by Municipal Operations Desk.',
      },
      req.user
    );

    if (!updated) {
      return res.status(404).json({ message: 'Issue not found.' });
    }

    return res.json({ message: 'Issue verified successfully.', issue: updated });
  } catch (error: any) {
    return res.status(500).json({ message: 'Error verifying issue.', error: error.message });
  }
}

export async function rejectIssue(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;
    const { rejectionReason } = req.body;

    if (!rejectionReason || !rejectionReason.trim()) {
      return res.status(400).json({ message: 'Rejection reason is required.' });
    }

    const updated = await dataStore.updateIssue(
      id,
      {
        status: 'Rejected',
        rejectionReason: rejectionReason.trim(),
      },
      req.user
    );

    if (!updated) {
      return res.status(404).json({ message: 'Issue not found.' });
    }

    return res.json({ message: 'Issue rejected.', issue: updated });
  } catch (error: any) {
    return res.status(500).json({ message: 'Error rejecting issue.', error: error.message });
  }
}

export async function assignIssue(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;
    const { department, officerId, priority, adminNotes } = req.body;

    if (!department) {
      return res.status(400).json({ message: 'Department is required for assignment.' });
    }

    const updates: any = {
      status: 'Assigned',
      assignedDepartment: department,
      adminNotes: adminNotes || `Assigned to ${department}`,
    };

    if (officerId) {
      updates.assignedOfficer = officerId;
    }
    if (priority) {
      updates.priority = priority;
    }

    const updated = await dataStore.updateIssue(id, updates, req.user);
    if (!updated) {
      return res.status(404).json({ message: 'Issue not found.' });
    }

    return res.json({ message: 'Issue assigned successfully.', issue: updated });
  } catch (error: any) {
    return res.status(500).json({ message: 'Error assigning issue.', error: error.message });
  }
}

export async function markResolvedByAdmin(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;
    const { resolutionNotes, resolutionImages } = req.body;

    const updated = await dataStore.updateIssue(
      id,
      {
        status: 'Resolved',
        resolution: {
          resolvedAt: new Date(),
          resolvedBy: req.user?.id,
          department: 'Municipal Operations Authority',
          resolutionNotes: resolutionNotes || 'Issue verified and marked resolved by Municipal Administrator.',
          resolutionImages: resolutionImages || [],
        },
      },
      req.user
    );

    if (!updated) {
      return res.status(404).json({ message: 'Issue not found.' });
    }

    return res.json({ message: 'Issue marked resolved by Administrator.', issue: updated });
  } catch (error: any) {
    return res.status(500).json({ message: 'Error resolving issue.', error: error.message });
  }
}

export async function getUsers(req: AuthRequest, res: Response) {
  try {
    const users = await dataStore.getAllUsers();
    return res.json({ users });
  } catch (error: any) {
    return res.status(500).json({ message: 'Error retrieving users.', error: error.message });
  }
}

export async function updateUserRole(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;
    const { role, department } = req.body;

    const user = await dataStore.findUserById(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    if (role && ['citizen', 'admin', 'officer'].includes(role)) {
      user.role = role;
    }
    if (department !== undefined) {
      user.department = department;
    }

    return res.json({ message: 'User updated successfully.', user });
  } catch (error: any) {
    return res.status(500).json({ message: 'Error updating user.', error: error.message });
  }
}

export async function getDepartments(req: AuthRequest, res: Response) {
  try {
    const departments = await dataStore.getDepartments();
    return res.json({ departments });
  } catch (error: any) {
    return res.status(500).json({ message: 'Error retrieving departments.', error: error.message });
  }
}

export async function createDepartment(req: AuthRequest, res: Response) {
  try {
    const { name, code, description, contactEmail, phone, headOfficer, categories } = req.body;
    if (!name || !code) {
      return res.status(400).json({ message: 'Department name and code are required.' });
    }

    const dept = await dataStore.createDepartment({
      name,
      code,
      description: description || '',
      contactEmail: contactEmail || '',
      phone: phone || '',
      headOfficer: headOfficer || '',
      categories: categories || [],
    });

    return res.status(201).json({ message: 'Department created.', department: dept });
  } catch (error: any) {
    return res.status(500).json({ message: 'Error creating department.', error: error.message });
  }
}
