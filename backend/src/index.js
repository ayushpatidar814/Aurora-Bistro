import { configDotenv } from 'dotenv';
import { connectMongo } from "./config/mongo.js";
import { app } from "./app.js";
import { initPassport } from "./services/googleOAuth.js";
import { logger } from "./config/logger.js";
import { seedMenuIfEmpty } from "./seed/seedMenu.js";

async function start() {
  initPassport();
  configDotenv();
  await connectMongo();
  await seedMenuIfEmpty();
  app.listen(process.env.PORT, () => logger.info(`Server listening on : ${process.env.PORT}`));
}

start().catch((err) => {
  logger.error("Failed to start server", { err: err?.message || String(err) });
  process.exit(1);
});

