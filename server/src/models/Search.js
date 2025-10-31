import mongoose from 'mongoose';

const searchSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    term: { type: String, required: true, index: true },
    timestamp: { type: Date, required: true, default: Date.now },
  },
  { timestamps: true }
);

export const Search = mongoose.models.Search || mongoose.model('Search', searchSchema);


