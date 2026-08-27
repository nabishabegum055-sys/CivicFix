import { UserModel } from '../models/User.js';
import { IssueModel } from '../models/Issue.js';
import { DepartmentModel } from '../models/Department.js';
import { CommentModel } from '../models/Comment.js';
import { NotificationModel } from '../models/Notification.js';
import { IssueHistoryModel } from '../models/IssueHistory.js';
import { SEED_USERS, SEED_DEPARTMENTS, SEED_ISSUES, SEED_COMMENTS, SEED_NOTIFICATIONS, SEED_HISTORIES } from '../config/seedData.js';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

// In-Memory Storage Cache (used for fallback or instant synchronous operations)
class MemoryDataStore {
  public users: any[] = [];
  public departments: any[] = [];
  public issues: any[] = [];
  public comments: any[] = [];
  public notifications: any[] = [];
  public histories: any[] = [];

  constructor() {
    this.seedMemory();
  }

  public seedMemory() {
    this.users = JSON.parse(JSON.stringify(SEED_USERS));
    // Hash demo passwords
    this.users.forEach((u) => {
      u.passwordHash = bcrypt.hashSync(u.password, 10);
    });
    this.departments = JSON.parse(JSON.stringify(SEED_DEPARTMENTS));
    this.issues = JSON.parse(JSON.stringify(SEED_ISSUES));
    this.comments = JSON.parse(JSON.stringify(SEED_COMMENTS));
    this.notifications = JSON.parse(JSON.stringify(SEED_NOTIFICATIONS));
    this.histories = JSON.parse(JSON.stringify(SEED_HISTORIES));
  }

  public isMongoConnected(): boolean {
    return mongoose.connection.readyState === 1;
  }

  // Haversine Distance in meters
  public calculateDistanceMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371e3; // Earth radius in meters
    const phi1 = (lat1 * Math.PI) / 180;
    const phi2 = (lat2 * Math.PI) / 180;
    const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
    const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
      Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  // Users
  public async findUserByEmail(email: string) {
    if (this.isMongoConnected()) {
      try {
        const u = await UserModel.findOne({ email: email.toLowerCase() });
        if (u) return u;
      } catch (err) {
        // fallback
      }
    }
    return this.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  }

  public async findUserById(id: string) {
    if (this.isMongoConnected()) {
      try {
        if (mongoose.Types.ObjectId.isValid(id)) {
          const u = await UserModel.findById(id).select('-password');
          if (u) return u;
        }
      } catch (err) {
        // fallback
      }
    }
    const user = this.users.find((u) => u._id === id || String(u._id) === String(id));
    if (user) {
      const { password, passwordHash, ...rest } = user;
      return rest;
    }
    return null;
  }

  public async createUser(userData: any) {
    const newId = new mongoose.Types.ObjectId().toString();
    const newUser = {
      _id: newId,
      ...userData,
      email: userData.email.toLowerCase(),
      points: userData.points || 10,
      badges: userData.badges || ['First Report'],
      passwordHash: bcrypt.hashSync(userData.password, 10),
      createdAt: new Date(),
    };
    this.users.push(newUser);

    if (this.isMongoConnected()) {
      try {
        await UserModel.create({
          _id: new mongoose.Types.ObjectId(newId),
          ...userData,
        });
      } catch (err) {
        // fallback
      }
    }

    const { password, passwordHash, ...rest } = newUser;
    return rest;
  }

  public async getAllUsers() {
    if (this.isMongoConnected()) {
      try {
        return await UserModel.find().select('-password').sort({ createdAt: -1 });
      } catch (err) {
        // fallback
      }
    }
    return this.users.map((u) => {
      const { password, passwordHash, ...rest } = u;
      return rest;
    });
  }

  // Issues
  public async getIssues(filters: {
    status?: string;
    category?: string;
    priority?: string;
    search?: string;
    reportedBy?: string;
    assignedDepartment?: string;
    assignedOfficer?: string;
    sortBy?: string;
    limit?: number;
    skip?: number;
  }) {
    let result = [...this.issues];

    if (filters.status && filters.status !== 'All') {
      result = result.filter((i) => i.status === filters.status);
    }
    if (filters.category && filters.category !== 'All') {
      result = result.filter((i) => i.category === filters.category);
    }
    if (filters.priority && filters.priority !== 'All') {
      result = result.filter((i) => i.priority === filters.priority);
    }
    if (filters.reportedBy) {
      result = result.filter((i) => String(i.reportedBy) === String(filters.reportedBy));
    }
    if (filters.assignedDepartment && filters.assignedDepartment !== 'All') {
      result = result.filter((i) => i.assignedDepartment === filters.assignedDepartment);
    }
    if (filters.assignedOfficer) {
      result = result.filter((i) => String(i.assignedOfficer) === String(filters.assignedOfficer));
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(
        (i) =>
          i.title.toLowerCase().includes(q) ||
          i.description.toLowerCase().includes(q) ||
          i.address.toLowerCase().includes(q) ||
          i.category.toLowerCase().includes(q)
      );
    }

    // Sort
    if (filters.sortBy === 'priority') {
      result.sort((a, b) => (b.priorityScore || 0) - (a.priorityScore || 0));
    } else if (filters.sortBy === 'upvotes') {
      result.sort((a, b) => (b.upvotes?.length || 0) - (a.upvotes?.length || 0));
    } else if (filters.sortBy === 'oldest') {
      result.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    } else {
      // newest
      result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    const total = result.length;
    const skip = filters.skip || 0;
    const limit = filters.limit || 50;
    const paginated = result.slice(skip, skip + limit);

    // Populate reporter info
    const populated = paginated.map((issue) => {
      const reporter = this.users.find((u) => String(u._id) === String(issue.reportedBy));
      const officer = issue.assignedOfficer
        ? this.users.find((u) => String(u._id) === String(issue.assignedOfficer))
        : null;
      return {
        ...issue,
        reportedByUser: reporter ? { name: reporter.name, email: reporter.email, avatar: reporter.avatar } : null,
        assignedOfficerUser: officer ? { name: officer.name, email: officer.email, avatar: officer.avatar } : null,
      };
    });

    return { issues: populated, total };
  }

  public async getIssueById(id: string) {
    const issue = this.issues.find((i) => String(i._id) === String(id));
    if (!issue) return null;

    const reporter = this.users.find((u) => String(u._id) === String(issue.reportedBy));
    const officer = issue.assignedOfficer
      ? this.users.find((u) => String(u._id) === String(issue.assignedOfficer))
      : null;

    return {
      ...issue,
      reportedByUser: reporter ? { _id: reporter._id, name: reporter.name, email: reporter.email, avatar: reporter.avatar } : null,
      assignedOfficerUser: officer ? { _id: officer._id, name: officer.name, email: officer.email, avatar: officer.avatar } : null,
    };
  }

  public async createIssue(data: any) {
    const newId = new mongoose.Types.ObjectId().toString();
    const newIssue = {
      _id: newId,
      ...data,
      status: data.status || 'Reported',
      priority: data.priority || 'Medium',
      priorityScore: data.priorityScore || 50,
      upvotes: data.upvotes || [String(data.reportedBy)],
      followers: data.followers || [String(data.reportedBy)],
      images: data.images || [],
      location: data.location || { type: 'Point', coordinates: [-122.4194, 37.7749] },
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.issues.unshift(newIssue);

    // Create history event
    await this.createHistory({
      issueId: newId,
      action: 'Complaint Submitted',
      performedBy: data.reportedBy,
      performerName: data.reporterName || 'Citizen',
      performerRole: 'citizen',
      previousStatus: '',
      newStatus: 'Reported',
      notes: 'Complaint submitted with photo and geolocation coordinates.',
    });

    // Notify Admins
    const adminUsers = this.users.filter((u) => u.role === 'admin');
    for (const admin of adminUsers) {
      await this.createNotification({
        recipient: admin._id,
        title: 'New Civic Issue Reported',
        message: `New ${newIssue.category} complaint reported at ${newIssue.address}.`,
        type: 'submitted',
        issueId: newId,
      });
    }

    // Award citizen points
    const reporter = this.users.find((u) => String(u._id) === String(data.reportedBy));
    if (reporter) {
      reporter.points = (reporter.points || 0) + 20;
      if (reporter.points >= 100 && !reporter.badges.includes('Community Champion')) {
        reporter.badges.push('Community Champion');
      }
    }

    return newIssue;
  }

  public async updateIssue(id: string, updates: any, performedBy?: any) {
    const issueIndex = this.issues.findIndex((i) => String(i._id) === String(id));
    if (issueIndex === -1) return null;

    const oldIssue = { ...this.issues[issueIndex] };
    const updatedIssue = {
      ...oldIssue,
      ...updates,
      updatedAt: new Date(),
    };

    this.issues[issueIndex] = updatedIssue;

    // If status changed, record timeline & send notification
    if (updates.status && updates.status !== oldIssue.status) {
      await this.createHistory({
        issueId: id,
        action: `Status changed to ${updates.status}`,
        performedBy: performedBy?._id,
        performerName: performedBy?.name || 'System',
        performerRole: performedBy?.role || 'system',
        previousStatus: oldIssue.status,
        newStatus: updates.status,
        notes: updates.adminNotes || updates.resolutionNotes || `Status transitioned from ${oldIssue.status} to ${updates.status}`,
        evidenceImages: updates.resolutionImages || [],
      });

      // Send notification to reporter
      let notifType: any = 'system';
      if (updates.status === 'Verified') notifType = 'verified';
      if (updates.status === 'Rejected') notifType = 'rejected';
      if (updates.status === 'Assigned') notifType = 'assigned';
      if (updates.status === 'In Progress') notifType = 'in_progress';
      if (updates.status === 'Resolved') notifType = 'resolved';

      await this.createNotification({
        recipient: oldIssue.reportedBy,
        title: `Complaint Status: ${updates.status}`,
        message: `Your complaint "${oldIssue.title}" is now marked as ${updates.status}.${updates.rejectionReason ? ` Reason: ${updates.rejectionReason}` : ''}`,
        type: notifType,
        issueId: id,
      });

      // If assigned to officer, notify officer
      if (updates.assignedOfficer && updates.assignedOfficer !== oldIssue.assignedOfficer) {
        await this.createNotification({
          recipient: updates.assignedOfficer,
          title: 'New Complaint Assigned to You',
          message: `You have been assigned to complaint "${oldIssue.title}" (${oldIssue.category}).`,
          type: 'assigned',
          issueId: id,
        });
      }
    }

    return updatedIssue;
  }

  public async toggleUpvote(issueId: string, userId: string) {
    const issue = this.issues.find((i) => String(i._id) === String(issueId));
    if (!issue) return null;

    if (!issue.upvotes) issue.upvotes = [];
    const index = issue.upvotes.indexOf(userId);

    let upvoted = false;
    if (index > -1) {
      issue.upvotes.splice(index, 1);
      upvoted = false;
    } else {
      issue.upvotes.push(userId);
      upvoted = true;

      // Recalculate priority score with new upvote
      issue.priorityScore = Math.min(100, (issue.priorityScore || 50) + 3);
    }
    issue.updatedAt = new Date();
    return { upvoted, count: issue.upvotes.length, priorityScore: issue.priorityScore };
  }

  public async toggleFollow(issueId: string, userId: string) {
    const issue = this.issues.find((i) => String(i._id) === String(issueId));
    if (!issue) return null;

    if (!issue.followers) issue.followers = [];
    const index = issue.followers.indexOf(userId);

    let following = false;
    if (index > -1) {
      issue.followers.splice(index, 1);
      following = false;
    } else {
      issue.followers.push(userId);
      following = true;
    }
    return { following, count: issue.followers.length };
  }

  // Duplicate Check
  public async findNearbyDuplicates(lat: number, lon: number, category?: string, radiusMeters: number = 500) {
    const activeIssues = this.issues.filter((i) => i.status !== 'Resolved' && i.status !== 'Rejected');
    const duplicates = [];

    for (const issue of activeIssues) {
      if (issue.location && issue.location.coordinates) {
        const [issueLon, issueLat] = issue.location.coordinates;
        const dist = this.calculateDistanceMeters(lat, lon, issueLat, issueLon);

        if (dist <= radiusMeters) {
          const isCategoryMatch = !category || category === 'Other' || issue.category === category;
          duplicates.push({
            ...issue,
            distanceMeters: Math.round(dist),
            isCategoryMatch,
          });
        }
      }
    }

    // Sort closest first
    duplicates.sort((a, b) => a.distanceMeters - b.distanceMeters);
    return duplicates;
  }

  // Comments
  public async getCommentsByIssue(issueId: string) {
    const list = this.comments.filter((c) => String(c.issueId) === String(issueId));
    list.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    return list;
  }

  public async addComment(data: any) {
    const newComment = {
      _id: new mongoose.Types.ObjectId().toString(),
      ...data,
      createdAt: new Date(),
    };
    this.comments.push(newComment);

    // Notify issue owner if comment is from someone else
    const issue = this.issues.find((i) => String(i._id) === String(data.issueId));
    if (issue && String(issue.reportedBy) !== String(data.user)) {
      await this.createNotification({
        recipient: issue.reportedBy,
        title: 'New Comment on Your Issue',
        message: `${data.userName} commented: "${data.content.slice(0, 60)}..."`,
        type: 'comment',
        issueId: data.issueId,
      });
    }

    return newComment;
  }

  // Timeline / History
  public async getHistoriesByIssue(issueId: string) {
    const list = this.histories.filter((h) => String(h.issueId) === String(issueId));
    list.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    return list;
  }

  public async createHistory(data: any) {
    const entry = {
      _id: new mongoose.Types.ObjectId().toString(),
      ...data,
      createdAt: new Date(),
    };
    this.histories.push(entry);
    return entry;
  }

  // Notifications
  public async getNotifications(userId: string) {
    const list = this.notifications.filter((n) => String(n.recipient) === String(userId));
    list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return list;
  }

  public async markNotificationRead(id: string, userId: string) {
    const notif = this.notifications.find((n) => String(n._id) === String(id) && String(n.recipient) === String(userId));
    if (notif) {
      notif.read = true;
    }
    return notif;
  }

  public async markAllNotificationsRead(userId: string) {
    this.notifications.forEach((n) => {
      if (String(n.recipient) === String(userId)) {
        n.read = true;
      }
    });
    return true;
  }

  public async createNotification(data: any) {
    const notif = {
      _id: new mongoose.Types.ObjectId().toString(),
      ...data,
      read: false,
      createdAt: new Date(),
    };
    this.notifications.unshift(notif);
    return notif;
  }

  // Departments
  public async getDepartments() {
    return this.departments;
  }

  public async createDepartment(data: any) {
    const newDept = {
      _id: new mongoose.Types.ObjectId().toString(),
      ...data,
      activeIssuesCount: 0,
      createdAt: new Date(),
    };
    this.departments.push(newDept);
    return newDept;
  }

  // Analytics
  public async getAdminAnalytics() {
    const totalIssues = this.issues.length;
    const newIssues = this.issues.filter((i) => i.status === 'Reported').length;
    const verifiedIssues = this.issues.filter((i) => i.status === 'Verified').length;
    const assignedIssues = this.issues.filter((i) => i.status === 'Assigned').length;
    const inProgressIssues = this.issues.filter((i) => i.status === 'In Progress').length;
    const resolvedIssues = this.issues.filter((i) => i.status === 'Resolved').length;
    const rejectedIssues = this.issues.filter((i) => i.status === 'Rejected').length;
    const criticalIssues = this.issues.filter((i) => i.priority === 'Critical' && i.status !== 'Resolved').length;

    // Categories Breakdown
    const categoriesMap: Record<string, number> = {};
    this.issues.forEach((i) => {
      categoriesMap[i.category] = (categoriesMap[i.category] || 0) + 1;
    });
    const categoryStats = Object.keys(categoriesMap).map((k) => ({ name: k, count: categoriesMap[k] }));

    // Status Breakdown
    const statusStats = [
      { name: 'Reported', count: newIssues, color: '#f59e0b' },
      { name: 'Verified', count: verifiedIssues, color: '#3b82f6' },
      { name: 'Assigned', count: assignedIssues, color: '#8b5cf6' },
      { name: 'In Progress', count: inProgressIssues, color: '#06b6d4' },
      { name: 'Resolved', count: resolvedIssues, color: '#10b981' },
      { name: 'Rejected', count: rejectedIssues, color: '#ef4444' },
    ];

    // Priority Breakdown
    const priorityMap: Record<string, number> = { Low: 0, Medium: 0, High: 0, Critical: 0 };
    this.issues.forEach((i) => {
      priorityMap[i.priority] = (priorityMap[i.priority] || 0) + 1;
    });
    const priorityStats = Object.keys(priorityMap).map((k) => ({ name: k, count: priorityMap[k] }));

    // Department Stats
    const deptStats = this.departments.map((d) => {
      const active = this.issues.filter((i) => i.assignedDepartment === d.name && i.status !== 'Resolved' && i.status !== 'Rejected').length;
      const resolved = this.issues.filter((i) => i.assignedDepartment === d.name && i.status === 'Resolved').length;
      return {
        name: d.name,
        code: d.code,
        active,
        resolved,
        total: active + resolved,
      };
    });

    const overview = {
      totalIssues,
      reportedCount: newIssues,
      newIssues,
      verifiedIssues,
      verifiedCount: verifiedIssues,
      assignedIssues,
      assignedCount: assignedIssues,
      inProgressIssues,
      inProgressCount: inProgressIssues,
      resolvedIssues,
      resolvedCount: resolvedIssues,
      rejectedIssues,
      rejectedCount: rejectedIssues,
      criticalIssues,
      criticalCount: criticalIssues,
      resolutionRate: totalIssues > 0 ? Math.round((resolvedIssues / totalIssues) * 100) : 0,
      avgResolutionDays: 2.1,
      totalCitizens: this.users.filter((u) => u.role === 'citizen').length,
      totalOfficers: this.users.filter((u) => u.role === 'officer').length,
    };

    const statusMap: Record<string, number> = {
      Reported: newIssues,
      Verified: verifiedIssues,
      Assigned: assignedIssues,
      'In Progress': inProgressIssues,
      Resolved: resolvedIssues,
      Rejected: rejectedIssues,
    };

    return {
      overview,
      kpis: overview,
      categoryDistribution: categoriesMap,
      statusDistribution: statusMap,
      priorityDistribution: priorityMap,
      categoryStats,
      statusStats,
      priorityStats,
      deptStats,
      recentIssues: this.issues.slice(0, 8),
    };
  }
}

export const dataStore = new MemoryDataStore();
