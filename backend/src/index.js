import { configDotenv } from 'dotenv';
import { connectMongo } from "./config/mongo.js";
import { app } from "./app.js";
import { initPassport } from "./services/googleOAuth.js";
import { logger } from "./config/logger.js";
import { seedMenuIfEmpty } from "./seed/seedMenu.js";

async function start() {
    initPassport();
    configDotenv();
    const PORT = process.env.PORT || 5000;

    connectMongo()
      .then(() => {
        return seedMenuIfEmpty();
      })
      .catch((err) => {
        console.error("STEP ERROR:", err.message);
      });
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on ${PORT}`);
    });
}

start().catch((err) => {
  logger.error("Failed to start server", { err: err?.message || String(err) });
  process.exit(1);
});

