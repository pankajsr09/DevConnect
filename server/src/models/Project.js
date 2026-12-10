import mongoose from 'mongoose';

const projectCommentSchema = new mongoose.Schema(
  {
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    text: { type: String, required: true, trim: true, maxlength: 1000 },
  },
  { timestamps: true }
);

const projectSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true, maxlength: 140 },
    tagline: { type: String, default: '', trim: true, maxlength: 220 },
    description: { type: String, required: true, trim: true, maxlength: 4000 },
    screenshots: [{ type: String }],
    techStack: [{ type: String, trim: true }],
    githubUrl: { type: String, default: '', trim: true },
    liveUrl: { type: String, default: '', trim: true },
    featured: { type: Boolean, default: false },
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    comments: [projectCommentSchema],
  },
  { timestamps: true }
);

projectSchema.index({ createdAt: -1 });

export default mongoose.model('Project', projectSchema);
