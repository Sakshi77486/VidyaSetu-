
import { Router } from "express";

import {
  signupSchema,
  loginSchema,
} from "../schemas/auth.schema.js";

import {
  signupUser,
  authenticateUser,
} from "../services/auth.service.js";

import {
  createSession,
  revokeSession,
} from "../services/session.service.js";

import { requireAuth } from "../middleware/auth.middleware.js";
import { requireRole } from "../middleware/role.middleware.js";

import {
  loginLimiter,
  signupLimiter,
} from "../middleware/rate-limit.middleware.js";

import {
  generateCsrfToken,
} from "../middleware/csrf.middleware.js";

const router = Router();

const SESSION_COOKIE = "vidyasetu_session";
const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000;

// Shared session cookie settings
const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  maxAge: SESSION_DURATION,
  path: "/",
};

// SIGNUP
router.post("/signup", signupLimiter, async (req, res) => {
  const validation = signupSchema.safeParse(req.body);

  if (!validation.success) {
    res.status(400).json({
      success: false,
      message: "Invalid signup details",
      errors: validation.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
    return;
  }

  try {
    // Create the parent or tutor account
    const user = await signupUser(validation.data);

    // Automatically create a server-side login session
    const session = await createSession(user.id);

    // Store the session token in an HttpOnly cookie
    res.cookie(
      SESSION_COOKIE,
      session.token,
      sessionCookieOptions
    );

    res.status(201).json({
      success: true,
      message: "Account created and logged in successfully",
      user,
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      res.status(409).json({
        success: false,
        message: "An account with this email or mobile number already exists",
      });
      return;
    }

    console.error("Signup error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to create account",
    });
  }
});

// LOGIN
router.post("/login", loginLimiter, async (req, res) => {
  const validation = loginSchema.safeParse(req.body);

  if (!validation.success) {
    res.status(400).json({
      success: false,
      message: "Invalid login details",
    });
    return;
  }

  try {
    const user = await authenticateUser(
      validation.data.identifier,
      validation.data.password
    );

    if (!user) {
      res.status(401).json({
        success: false,
        message: "Invalid email/mobile or password",
      });
      return;
    }

    const session = await createSession(user.id);

    res.cookie(
      SESSION_COOKIE,
      session.token,
      sessionCookieOptions
    );

    res.status(200).json({
      success: true,
      message: "Login successful",
      user,
    });
  } catch (error) {
    console.error("Login error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to log in",
    });
  }
});

// CURRENT LOGGED-IN USER
router.get("/me", requireAuth, (_req, res) => {
  res.status(200).json({
    success: true,
    user: res.locals.authUser,
  });
});

// LOGOUT
router.post("/logout", async (req, res) => {
  try {
    const token = req.cookies?.[SESSION_COOKIE];

    if (typeof token === "string" && token) {
      await revokeSession(token);
    }

    res.clearCookie(SESSION_COOKIE, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });

    res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    console.error("Logout error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to log out",
    });
  }
});

// PARENT ROLE CHECK
router.get(
  "/parent-only",
  requireAuth,
  requireRole("PARENT"),
  (_req, res) => {
    res.status(200).json({
      success: true,
      message: "Parent access granted",
    });
  }
);

// TUTOR ROLE CHECK
router.get(
  "/tutor-only",
  requireAuth,
  requireRole("TUTOR"),
  (_req, res) => {
    res.status(200).json({
      success: true,
      message: "Tutor access granted",
    });
  }
);

// GENERATE CSRF TOKEN
router.get("/csrf-token", (req, res) => {
  const csrfToken = generateCsrfToken(req, res, {
    overwrite: true,
  });

  res.status(200).json({
    success: true,
    csrfToken,
  });
});

export default router;
