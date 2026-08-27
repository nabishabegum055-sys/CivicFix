import mongoose, { Schema, Document } from 'mongoose';

export interface IIssueHistory extends Document {
  issueId: mongoose.Types.ObjectId | string;
  action: string;
  performedBy: mongoose.Types.ObjectId | string;
  performerName: string;
  performerRole: 'citizen' | 'admin' | 'officer' | 'system';
  previousStatus?: string;
  newStatus?: string;
  notes?: string;
  evidenceImages?: string[];
  createdAt: Date;
}

const IssueHistorySchema = new Schema<IIssueHistory>(
  {
    issueId: { type: Schema.Types.ObjectId, ref: 'Issue', required: true },
    action: { type: String, required: true },
    performedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    performerName: { type: String, default: 'CivicFix System' },
    performerRole: { type: String, enum: ['citizen', 'admin', 'officer', 'system'], default: 'system' },
    previousStatus: { type: String },
    newStatus: { type: String },
    notes: { type: String, default: '' },
    evidenceImages: { type: [String], default: [] },
  },
  { timestamps: true }
);

IssueHistorySchema.index({ issueId: 1, createdAt: 1 });

export const IssueHistoryModel = (mongoose.models.IssueHistory as mongoose.Model<IIssueHistory>) || mongoose.model<IIssueHistory>('IssueHistory', IssueHistorySchema);
