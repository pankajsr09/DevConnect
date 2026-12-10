import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema(
  {
    applicant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    role: { type: String, required: true },
    message: { type: String, required: true, maxlength: 800 },
    status: { type: String, enum: ['pending', 'accepted', 'declined'], default: 'pending' },
  },
  { timestamps: true }
);

const collaborationSchema = new mongoose.Schema(
  {
    creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true, maxlength: 140 },
    summary: { type: String, required: true, maxlength: 2000 },
    rolesNeeded: [{ type: String, trim: true }],
    techStack: [{ type: String, trim: true }],
    commitment: { type: String, default: 'Part-time / Nights & Weekends' },
    stage: { type: String, enum: ['Idea', 'Prototype', 'MVP', 'Open Source'], default: 'Prototype' },
    repoUrl: { type: String, default: '' },
    status: { type: String, enum: ['open', 'closed'], default: 'open' },
    applications: [applicationSchema],
  },
  { timestamps: true }
);

export default mongoose.model('Collaboration', collaborationSchema);
