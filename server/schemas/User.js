import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema(
  {
    provider: { type: String, required: true },
    oauthId: { type: String, required: true, index: true },
    email: { type: String },
    name: { type: String },
    avatarUrl: { type: String },
  },
  { timestamps: true }
);

UserSchema.index({ provider: 1, oauthId: 1 }, { unique: true });

const User = mongoose.models.User || mongoose.model('User', UserSchema);
export default User;


