export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'citizen' | 'admin' | 'officer';
  phone?: string;
  department?: string;
  avatar?: string;
  points?: number;
  badges?: string[];
  createdAt?: string;
}

export interface Issue {
  _id: string;
  title: string;
  description: string;
  category: string;
  images: string[];
  location: {
    type: 'Point';
    coordinates: [number, number]; // [longitude, latitude]
  };
  address: string;
  ward?: string;
  status: 'Reported' | 'Verified' | 'Assigned' | 'In Progress' | 'Resolved' | 'Rejected';
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  priorityScore: number;
  reportedBy: string | User;
  reportedByUser?: {
    name: string;
    email: string;
    avatar?: string;
  };
  assignedDepartment?: string;
  assignedOfficer?: string | User;
  assignedOfficerUser?: {
    name: string;
    email: string;
    avatar?: string;
  };
  rejectionReason?: string;
  adminNotes?: string;
  upvotes: string[];
  followers: string[];
  aiAnalysis?: {
    suggestedCategory?: string;
    suggestedTitle?: string;
    severity?: 'Low' | 'Medium' | 'High' | 'Critical';
    priority?: 'Low' | 'Medium' | 'High' | 'Critical';
    suggestedDepartment?: string;
    summary?: string;
    safetyRisk?: boolean;
    confidence?: number;
  };
  resolution?: {
    resolvedAt?: string;
    resolvedBy?: string | User;
    department?: string;
    resolutionNotes?: string;
    resolutionImages?: string[];
  };
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  _id: string;
  issueId: string;
  user: string;
  userName: string;
  userRole: 'citizen' | 'admin' | 'officer';
  userAvatar?: string;
  content: string;
  createdAt: string;
}

export interface IssueHistory {
  _id: string;
  issueId: string;
  action: string;
  performerName: string;
  performerRole: 'citizen' | 'admin' | 'officer' | 'system';
  previousStatus?: string;
  newStatus?: string;
  notes?: string;
  evidenceImages?: string[];
  createdAt: string;
}

export interface NotificationItem {
  _id: string;
  recipient: string;
  title: string;
  message: string;
  type: 'submitted' | 'verified' | 'rejected' | 'assigned' | 'in_progress' | 'resolved' | 'comment' | 'upvote' | 'system';
  issueId?: string;
  read: boolean;
  createdAt: string;
}

export interface Department {
  _id: string;
  name: string;
  code: string;
  description: string;
  contactEmail: string;
  phone: string;
  headOfficer: string;
  categories: string[];
  activeIssuesCount: number;
}
