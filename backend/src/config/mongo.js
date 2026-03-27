import mongoose from "mongoose";
import { logger } from "./logger.js";

async function connectMongo() {
  mongoose.set("strictQuery", true);
  await mongoose.connect(process.env.MONGODB_URI);
  logger.info("Connected to MongoDB");
}
export { connectMongo };

