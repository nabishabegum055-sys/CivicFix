import mongoose, { Schema, Document } from 'mongoose';

export interface IComment extends Document {
  issueId: mongoose.Types.ObjectId | string;
  user: mongoose.Types.ObjectId | any;
  userName: string;
  userRole: 'citizen' | 'admin' | 'officer';
  userAvatar?: string;
  content: string;
  createdAt: Date;
}

const CommentSchema = new Schema<IComment>(
  {
    issueId: { type: Schema.Types.ObjectId, ref: 'Issue', required: true },
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    userName: { type: String, required: true },
    userRole: { type: String, enum: ['citizen', 'admin', 'officer'], default: 'citizen' },
    userAvatar: { type: String, default: '' },
    content: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

CommentSchema.index({ issueId: 1, createdAt: -1 });

export const CommentModel = (mongoose.models.Comment as mongoose.Model<IComment>) || mongoose.model<IComment>('Comment', CommentSchema);
