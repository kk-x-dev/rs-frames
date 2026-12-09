import mongoose from "mongoose";
import type { Db } from "mongodb";

const connectDB = async (): Promise<void> => {
  try {
    const mongoUri = process.env.MONGO_URI;

    if (!mongoUri) {
      throw new Error("MONGO_URI is not defined in environment variables");
    }

    const conn = await mongoose.connect(mongoUri);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error("MongoDB connection error:", error);
    process.exit(1);
  }
};

export const getDb = (): Db => {
  const db = mongoose.connection.db;
  if (!db) {
    throw new Error("Database not connected yet. Call connectDB() before getDb().");
  }
  return db;
};

export default connectDB;