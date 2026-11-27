
import { prisma } from "../lib/prisma.js";
import {
  hashPassword,
  verifyPassword,
} from "./password.service.js";
import type { SignupInput } from "../schemas/auth.schema.js";

export async function signupUser(input: SignupInput) {
  const passwordHash = await hashPassword(input.password);

  const feePaise = input.role === "PARENT" ? 49900 : 29900;

  const user = await prisma.user.create({
    data: {
      name: input.name,
      email: input.email,
      mobile: input.mobile,
      passwordHash,
      role: input.role,

      ...(input.role === "PARENT"
        ? { parentProfile: { create: {} } }
        : { tutorProfile: { create: {} } }),

      registrations: {
        create: {
          feePaise,
        },
      },
    },
    select: {
      id: true,
      name: true,
      email: true,
      mobile: true,
      role: true,
      status: true,
      createdAt: true,
    },
  });

  return user;
}

export async function authenticateUser(
  identifier: string,
  password: string
) {
  const normalizedIdentifier = identifier.trim();

  const user = await prisma.user.findFirst({
    where: {
      OR: [
        { email: normalizedIdentifier.toLowerCase() },
        { mobile: normalizedIdentifier },
      ],
    },
    select: {
      id: true,
      name: true,
      email: true,
      mobile: true,
      passwordHash: true,
      role: true,
      status: true,
    },
  });

  if (!user) {
    return null;
  }

  const passwordValid = await verifyPassword(
    password,
    user.passwordHash
  );

  if (!passwordValid || user.status !== "ACTIVE") {
    return null;
  }

  const { passwordHash: _, ...safeUser } = user;

  return safeUser;
}
