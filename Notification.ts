import mongoose, { Schema, Document } from 'mongoose';

export interface INotification extends Document {
  recipient: mongoose.Types.ObjectId | string;
  title: string;
  message: string;
  type: 'submitted' | 'verified' | 'rejected' | 'assigned' | 'in_progress' | 'resolved' | 'comment' | 'upvote' | 'system';
  issueId?: mongoose.Types.ObjectId | string;
  read: boolean;
  createdAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    recipient: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: {
      type: String,
      enum: ['submitted', 'verified', 'rejected', 'assigned', 'in_progress', 'resolved', 'comment', 'upvote', 'system'],
      default: 'system',
    },
    issueId: { type: Schema.Types.ObjectId, ref: 'Issue', default: null },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

NotificationSchema.index({ recipient: 1, read: 1, createdAt: -1 });

export const NotificationModel = (mongoose.models.Notification as mongoose.Model<INotification>) || mongoose.model<INotification>('Notification', NotificationSchema);
