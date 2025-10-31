import mongoose from 'mongoose';

export async function connectToDatabase() {
  const mongoUrl = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/mern_oauth_unsplash';
  if (mongoose.connection.readyState === 1) return;
  await mongoose.connect(mongoUrl, {
    autoIndex: true,
  });
}


