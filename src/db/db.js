import mongoose from 'mongoose';
import { config } from '../config/env.js';

export async function connectDB() {
  await mongoose.connect(config.mongodbUri);
  console.log('Connected to MongoDB');
}

export async function closeDB() {
  await mongoose.disconnect();
  console.log('Disconnected from MongoDB');
}
