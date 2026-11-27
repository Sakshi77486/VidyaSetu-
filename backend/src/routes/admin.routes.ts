
import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { requireRole } from "../middleware/role.middleware.js";

const router = Router();

// All routes below require an authenticated ADMIN.
router.use(requireAuth, requireRole("ADMIN"));

// GET /api/admin/me
router.get("/me", (_req, res) => {
  res.status(200).json({
    success: true,
    user: res.locals.authUser,
  });
});

// GET /api/admin/overview
router.get("/overview", async (_req, res) => {
  try {
    const [
      totalParents,
      totalTutors,
      pendingVerifications,
      totalRegistrations,
      successfulPayments,
      pendingTuitionRequests,
      totalMatches,
    ] = await Promise.all([
      prisma.user.count({
        where: { role: "PARENT", status: "ACTIVE" },
      }),
      prisma.user.count({
        where: { role: "TUTOR", status: "ACTIVE" },
      }),
      prisma.tutorVerification.count({
        where: { status: "PENDING" },
      }),
      prisma.registration.count(),
      prisma.payment.count({
        where: { status: "SUCCESS" },
      }),
      prisma.tuitionRequest.count({
        where: { status: "SUBMITTED" },
      }),
      prisma.match.count(),
    ]);

    res.status(200).json({
      success: true,
      overview: {
        totalParents,
        totalTutors,
        pendingVerifications,
        totalRegistrations,
        successfulPayments,
        pendingTuitionRequests,
        totalMatches,
      },
    });
  } catch (error) {
    console.error("Admin overview error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to load admin overview",
    });
  }
});

export default router;

