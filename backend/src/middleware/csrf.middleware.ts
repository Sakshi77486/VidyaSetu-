
import { randomBytes } from "node:crypto";
import type { Request, Response, NextFunction } from "express";
import { doubleCsrf } from "csrf-csrf";

const isProduction = process.env.NODE_ENV === "production";

const getSecret = (): string => {
  const secret = process.env.CSRF_SECRET;

  if (!secret || secret.length < 64) {
    throw new Error("CSRF_SECRET must contain at least 32 random bytes");
  }

  return secret;
};

// Create an anonymous CSRF session for visitors who are not logged in.
export function ensureCsrfSession(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const authenticatedSession = req.cookies?.vidyasetu_session;
  const anonymousSession = req.cookies?.vidyasetu_csrf_session;

  if (!authenticatedSession && !anonymousSession) {
    const newSession = randomBytes(32).toString("hex");

    res.cookie("vidyasetu_csrf_session", newSession, {
      httpOnly: true,
      secure: isProduction,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 1000,
    });

    // Make the new session available during this request.
    if (!req.cookies) {
      req.cookies = {};
    }

    req.cookies.vidyasetu_csrf_session = newSession;
  }

  next();
}

// Configure double-submit cookie CSRF protection.
const csrf = doubleCsrf({
  getSecret,

  getSessionIdentifier: (req) => {
    const sessionId =
      req.cookies?.vidyasetu_session ??
      req.cookies?.vidyasetu_csrf_session;

    if (typeof sessionId !== "string" || !sessionId) {
      throw new Error("CSRF session identifier is missing");
    }

    return sessionId;
  },

  cookieName: "vidyasetu_csrf",

  cookieOptions: {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    path: "/",
  },

  ignoredMethods: ["GET", "HEAD", "OPTIONS"],

  getCsrfTokenFromRequest: (req) => req.headers["x-csrf-token"],
});

export const generateCsrfToken = csrf.generateCsrfToken;
export const doubleCsrfProtection = csrf.doubleCsrfProtection;
