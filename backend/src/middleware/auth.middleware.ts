
import type { Request, Response, NextFunction } from "express";
import { getSessionUser } from "../services/session.service.js";

export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const token = req.cookies?.vidyasetu_session;

    if (typeof token !== "string" || !token) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });
      return;
    }

    const user = await getSessionUser(token);

    if (!user) {
      res.status(401).json({
        success: false,
        message: "Session is invalid or expired. Please log in again.",
      });
      return;
    }

    res.locals.authUser = user;

    next();
  } catch (error) {
    console.error("Authentication middleware error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to verify authentication",
    });
  }
}
