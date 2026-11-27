
import "dotenv/config";

import cookieParser from "cookie-parser";
import express from "express";
import cors from "cors";
import helmet from "helmet";

import healthRoutes from "./routes/health.routes.js";
import authRoutes from "./routes/auth.routes.js";
import adminRoutes from "./routes/admin.routes.js";

import {
  ensureCsrfSession,
  doubleCsrfProtection,
} from "./middleware/csrf.middleware.js";

const app = express();

app.use(helmet());
app.use(cookieParser());

app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
  })
);

app.use(express.json({ limit: "10kb" }));

// Create CSRF session before validating requests.
app.use(ensureCsrfSession);

// Protect unsafe API requests.
app.use("/api", doubleCsrfProtection);

// API routes
app.use("/api", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);

export default app;
