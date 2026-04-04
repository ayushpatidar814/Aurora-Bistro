import mongoose from "mongoose";
import { logger } from "./logger.js";

async function connectMongo() {
  try {
    mongoose.set("strictQuery", true);
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    logger.info("Connected to MongoDB");
  } catch (error) {
    console.error("Mongo connection failed:", error.message)
    throw error;
  }
}
export { connectMongo };

