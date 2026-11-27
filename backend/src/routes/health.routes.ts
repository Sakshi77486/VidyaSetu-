
import { Router } from "express";
import { prisma } from "../lib/prisma.js";

const router = Router();

// Backend health check
router.get("/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "VidyaSetu API is running",
    timestamp: new Date().toISOString(),
  });
});

// Database health check
router.get("/db-health", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    res.status(200).json({
      success: true,
      message: "Database connection is healthy",
    });
  } catch (error) {
    console.error("Database health check failed:", error);

    res.status(503).json({
      success: false,
      message: "Database is currently unavailable",
    });
  }
});

export default router;
