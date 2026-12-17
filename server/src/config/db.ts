import mongoose from "mongoose";
import type { Db } from "mongodb";

let connectionPromise: Promise<void> | undefined;

const connectDB = async (): Promise<void> => {
  const mongoUri = process.env.MONGO_URI;
  const mongoDb = process.env.MONGO_DB;

  if (!mongoUri) {
    throw new Error("MONGO_URI is not defined in environment variables");
  }

  if (mongoose.connection.readyState === 1) {
    return;
  }

  if (!connectionPromise) {
    connectionPromise = mongoose
      .connect(mongoUri, mongoDb ? { dbName: mongoDb } : undefined)
      .then((conn) => {
        console.log(
          `MongoDB Connected: ${conn.connection.host} (db: ${conn.connection.name})`
        );
      });
  }

  try {
    await connectionPromise;
    connectionPromise = undefined;
  } catch (error) {
    connectionPromise = undefined;
    console.error("MongoDB connection error:", error);
    throw error;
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