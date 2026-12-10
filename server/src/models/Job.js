import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema(
  {
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    location: { type: String, default: 'Remote' },
    remote: { type: Boolean, default: true },
    type: { type: String, enum: ['Full-time', 'Contract', 'Part-time', 'Internship'], default: 'Full-time' },
    salaryRange: { type: String, default: '$120k - $165k' },
    techStack: [{ type: String, trim: true }],
    description: { type: String, required: true, maxlength: 3000 },
    applyUrl: { type: String, default: '' },
    applicants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

export default mongoose.model('Job', jobSchema);
