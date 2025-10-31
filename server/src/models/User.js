import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    provider: { type: String, required: true },
    providerId: { type: String, required: true, index: true, unique: true },
    name: { type: String },
    email: { type: String },
    avatarUrl: { type: String },
  },
  { timestamps: true }
);

export const User = mongoose.models.User || mongoose.model('User', userSchema);


