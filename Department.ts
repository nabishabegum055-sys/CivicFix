import mongoose, { Schema, Document } from 'mongoose';

export interface IDepartment extends Document {
  name: string;
  code: string;
  description: string;
  contactEmail: string;
  phone: string;
  headOfficer: string;
  categories: string[];
  activeIssuesCount: number;
}

const DepartmentSchema = new Schema<IDepartment>(
  {
    name: { type: String, required: true, unique: true, trim: true },
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    description: { type: String, default: '' },
    contactEmail: { type: String, default: '' },
    phone: { type: String, default: '' },
    headOfficer: { type: String, default: '' },
    categories: { type: [String], default: [] },
    activeIssuesCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const DepartmentModel = (mongoose.models.Department as mongoose.Model<IDepartment>) || mongoose.model<IDepartment>('Department', DepartmentSchema);
