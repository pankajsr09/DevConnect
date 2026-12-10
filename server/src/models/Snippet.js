import mongoose from 'mongoose';

const snippetSchema = new mongoose.Schema(
  {
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '', maxlength: 500 },
    language: { type: String, default: 'javascript' },
    code: { type: String, required: true },
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    forks: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model('Snippet', snippetSchema);
