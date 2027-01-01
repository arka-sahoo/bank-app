import * as argon2 from "argon2";
import { Hono } from "hono";
import { z } from "zod";
import { Prisma } from "#app/generated/prisma/client";
import { db } from "#app/lib/db";
import { createHash, randomBytes } from "node:crypto";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import { env } from "#app/lib/env";

const registrationSchema = z.object({
  email: z.string().trim().email().transform((email) => email.toLowerCase()),
  password: z.string().min(12).max(128),
});

const loginSchema = z.object({
  email: z.string().trim().email().transform((email) => email.toLowerCase()),
  password: z.string().min(1).max(128),
});

export const auth = new Hono();

auth.post("/register", async (c) => {
  let body: unknown;

  try {
    body = await c.req.json();
  } catch {
    return c.json(
      { error: { code: "INVALID_JSON", message: "Request body must be valid JSON." } },
      400,
    );
  }

  const parsed = registrationSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      { error: { code: "INVALID_INPUT", message: "Provide a valid email and a password of 12–128 characters." } },
      400,
    );
  }

  const passwordHash = await argon2.hash(parsed.data.password);

  try {
    const user = await db.user.create({
      data: { email: parsed.data.email, passwordHash },
      select: { id: true, email: true, createdAt: true },
    });

    return c.json({ user }, 201);
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return c.json(
        { error: { code: "EMAIL_IN_USE", message: "An account with this email already exists." } },
        409,
      );
    }

    throw error;
  }
});

auth.post("/login", async (c) => {
  let body: unknown;

  try {
    body = await c.req.json();
  } catch {
    return c.json(
      { error: { code: "INVALID_JSON", message: "Request body must be valid JSON." } },
      400,
    );
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      { error: { code: "INVALID_INPUT", message: "Provide a valid email and password." } },
      400,
    );
  }

  const user = await db.user.findUnique({
    where: { email: parsed.data.email },
    select: { id: true, email: true, passwordHash: true, createdAt: true },
  });

  if (!user || !(await argon2.verify(user.passwordHash, parsed.data.password))) {
    return c.json(
      { error: { code: "INVALID_CREDENTIALS", message: "Email or password is incorrect." } },
      401,
    );
  }

  const token = randomBytes(32).toString("base64url");
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  await db.session.create({
    data: { tokenHash, userId: user.id, expiresAt },
  });

  setCookie(c, "bank_session", token, {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "Lax",
    path: "/",
    expires: expiresAt,
  });

  return c.json({
    user: { id: user.id, email: user.email, createdAt: user.createdAt },
  });
});

auth.get("/me", async (c) => {
  const token = getCookie(c, "bank_session");

  if (!token) {
    return c.json(
      { error: { code: "UNAUTHORIZED", message: "Authentication required." } },
      401,
    );
  }

  const tokenHash = createHash("sha256").update(token).digest("hex");
  const session = await db.session.findUnique({
    where: { tokenHash },
    include: {
      user: { select: { id: true, email: true, createdAt: true } },
    },
  });

  if (!session || session.expiresAt <= new Date()) {
    if (session) {
      await db.session.delete({ where: { id: session.id } });
    }
    deleteCookie(c, "bank_session", { path: "/" });
    return c.json(
      { error: { code: "UNAUTHORIZED", message: "Authentication required." } },
      401,
    );
  }

  return c.json({ user: session.user });
});

auth.post("/logout", async (c) => {
  const token = getCookie(c, "bank_session");

  if (token) {
    const tokenHash = createHash("sha256").update(token).digest("hex");
    await db.session.deleteMany({ where: { tokenHash } });
  }

  deleteCookie(c, "bank_session", { path: "/" });
  return c.json({ message: "Logged out." });
});
