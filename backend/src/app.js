import express from "express";
import helmet from "helmet";
import cors from "cors";
import morgan from "morgan";
import mongoSanitize from "express-mongo-sanitize";

import { errorHandler } from "./middlewares/errorHandler.js";
import routesV1 from "./routes/index.js";
import { swaggerSpec, swaggerUi } from "./docs/swagger.js";

const app = express();

app.disable("x-powered-by");
app.use(helmet());
app.use(mongoSanitize());

app.use(
  cors({
    origin: 'http://localhost:5173',
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    credentials: true
  })
);

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

// Request logs
app.use(morgan("combined"));

// Health check
app.get("/health", (req, res) => res.json({ ok: true }));

// Docs
app.use("/api/v1/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get("/api/v1", (req, res) => res.json({ name: "restaurant-api" }));

app.use("/api/v1", routesV1);

app.use(errorHandler);

app.get('/', (req, res) => {
  res.send("Server is running...")
})

export { app };