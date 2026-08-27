import mongoose, { Schema, Document } from 'mongoose';

export interface IIssue extends Document {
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
  reportedBy: mongoose.Types.ObjectId | any;
  assignedDepartment?: string;
  assignedOfficer?: mongoose.Types.ObjectId | any;
  rejectionReason?: string;
  adminNotes?: string;
  upvotes: string[]; // array of user IDs
  followers: string[]; // array of user IDs
  aiAnalysis?: {
    suggestedCategory?: string;
    suggestedTitle?: string;
    severity?: 'Low' | 'Medium' | 'High' | 'Critical';
    priority?: 'Low' | 'Medium' | 'High' | 'Critical';
    suggestedDepartment?: string;
    summary?: string;
    safetyRisk?: boolean;
    confidence?: number;
    rawAnalysis?: string;
  };
  resolution?: {
    resolvedAt?: Date;
    resolvedBy?: mongoose.Types.ObjectId | any;
    department?: string;
    resolutionNotes?: string;
    resolutionImages?: string[];
  };
  createdAt: Date;
  updatedAt: Date;
}

const IssueSchema = new Schema<IIssue>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: [
        'Pothole',
        'Road Damage',
        'Garbage',
        'Water Leakage',
        'Drainage',
        'Broken Streetlight',
        'Electricity',
        'Fallen Tree',
        'Public Property Damage',
        'Other',
      ],
      default: 'Other',
    },
    images: { type: [String], default: [] },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: true,
        default: [77.5946, 12.9716],
      },
    },
    address: { type: String, required: true, trim: true },
    ward: { type: String, default: 'Ward 14' },
    status: {
      type: String,
      enum: ['Reported', 'Verified', 'Assigned', 'In Progress', 'Resolved', 'Rejected'],
      default: 'Reported',
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Critical'],
      default: 'Medium',
    },
    priorityScore: { type: Number, default: 50 },
    reportedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    assignedDepartment: { type: String, default: '' },
    assignedOfficer: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    rejectionReason: { type: String, default: '' },
    adminNotes: { type: String, default: '' },
    upvotes: { type: [String], default: [] },
    followers: { type: [String], default: [] },
    aiAnalysis: {
      suggestedCategory: { type: String },
      suggestedTitle: { type: String },
      severity: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'] },
      priority: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'] },
      suggestedDepartment: { type: String },
      summary: { type: String },
      safetyRisk: { type: Boolean, default: false },
      confidence: { type: Number, default: 85 },
      rawAnalysis: { type: String },
    },
    resolution: {
      resolvedAt: { type: Date },
      resolvedBy: { type: Schema.Types.ObjectId, ref: 'User' },
      department: { type: String },
      resolutionNotes: { type: String },
      resolutionImages: { type: [String], default: [] },
    },
  },
  { timestamps: true }
);

// 2dsphere index for geospatial proximity queries
IssueSchema.index({ location: '2dsphere' });
IssueSchema.index({ status: 1 });
IssueSchema.index({ category: 1 });
IssueSchema.index({ priority: 1 });
IssueSchema.index({ priorityScore: -1 });
IssueSchema.index({ createdAt: -1 });

export const IssueModel = (mongoose.models.Issue as mongoose.Model<IIssue>) || mongoose.model<IIssue>('Issue', IssueSchema);
