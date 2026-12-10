import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    username: { type: String, required: true, unique: true, lowercase: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    headline: { type: String, default: 'Software Developer', trim: true },
    bio: { type: String, default: '', maxlength: 800 },
    location: { type: String, default: 'Remote', trim: true },
    avatar: { type: String, default: '' },
    coverImage: { type: String, default: '' },
    skills: [{ type: String, trim: true }],
    primaryLanguage: { type: String, default: 'TypeScript', trim: true },
    experienceLevel: {
      type: String,
      enum: ['Junior', 'Mid-Level', 'Senior', 'Staff', 'Founder'],
      default: 'Mid-Level',
    },
    lookingForCollaborators: { type: Boolean, default: false },
    collaboratorNote: { type: String, default: '', maxlength: 240 },
    links: {
      github: { type: String, default: '' },
      linkedin: { type: String, default: '' },
      portfolio: { type: String, default: '' },
    },
    githubUsername: { type: String, default: '', trim: true },
    followers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    following: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    bookmarks: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Post' }],
    preferences: {
      theme: { type: String, enum: ['light', 'dark'], default: 'light' },
      emailNotifications: { type: Boolean, default: true },
      profileVisibility: { type: String, enum: ['public', 'network'], default: 'public' },
      showOnlineStatus: { type: Boolean, default: true },
    },
    lastSeen: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

userSchema.index({ name: 'text', username: 'text', headline: 'text', skills: 'text' });

export default mongoose.model('User', userSchema);
