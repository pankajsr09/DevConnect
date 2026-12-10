import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema(
  {
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    text: { type: String, required: true, trim: true, maxlength: 1000 },
  },
  { timestamps: true }
);

const postSchema = new mongoose.Schema(
  {
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    content: { type: String, required: true, trim: true, maxlength: 3000 },
    image: { type: String, default: '' },
    codeSnippet: {
      code: { type: String, default: '' },
      language: { type: String, default: 'javascript' },
      filename: { type: String, default: '' },
    },
    tags: [{ type: String, trim: true }],
    community: { type: mongoose.Schema.Types.ObjectId, ref: 'Community', default: null },
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    shares: { type: Number, default: 0 },
    comments: [commentSchema],
  },
  { timestamps: true }
);

postSchema.index({ createdAt: -1 });
postSchema.index({ tags: 1 });

export default mongoose.model('Post', postSchema);
