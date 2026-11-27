
import { createHash, randomBytes } from "node:crypto";
import { prisma } from "../lib/prisma.js";

const SESSION_DURATION_DAYS = 7;

// Convert the original token into a SHA-256 hash.
function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

// Create a new session.
export async function createSession(userId: string) {
  const token = randomBytes(32).toString("hex");
  const tokenHash = hashToken(token);

  const expiresAt = new Date(
    Date.now() + SESSION_DURATION_DAYS * 24 * 60 * 60 * 1000
  );

  await prisma.userSession.create({
    data: {
      userId,
      tokenHash,
      expiresAt,
    },
  });

  // Return the original token only to the server.
  return { token, expiresAt };
}

// Find a valid session and its user.
export async function getSessionUser(token: string) {
  const tokenHash = hashToken(token);

  const session = await prisma.userSession.findUnique({
    where: { tokenHash },
    select: {
      expiresAt: true,
      revokedAt: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          mobile: true,
          role: true,
          status: true,
        },
      },
    },
  });

  if (
    !session ||
    session.revokedAt ||
    session.expiresAt <= new Date() ||
    session.user.status !== "ACTIVE"
  ) {
    return null;
  }

  return session.user;
}

// Revoke a session during logout.
export async function revokeSession(token: string) {
  const tokenHash = hashToken(token);

  await prisma.userSession.updateMany({
    where: {
      tokenHash,
      revokedAt: null,
    },
    data: {
      revokedAt: new Date(),
    },
  });
}
