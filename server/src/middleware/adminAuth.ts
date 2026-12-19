import bcrypt from "bcryptjs";
import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import type { AdminModel } from "../types/admin.js";

const COOKIE_NAME = "admin_token";
const TOKEN_ISSUER = "rs-frames";
const TOKEN_AUDIENCE = "rs-frames-admin";
// 10days
const TOKEN_LIFETIME_SECONDS = Number(process.env.TOKEN_EXPIRE_VAL) || 10 * 24 * 60 * 60 ;

let adminProfilePromise: Promise<AdminModel> | undefined;

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret || Buffer.byteLength(secret, "utf8") < 32) {
    throw new Error("JWT_SECRET must be set to a value of at least 32 bytes");
  }
  return secret;
}

export function getAdminProfile(): Promise<AdminModel> {
  if (!adminProfilePromise) {
    const username = process.env.USERNAME;
    const password = process.env.PASSWORD;

    if (!username?.trim() || !password) {
      throw new Error("USERNAME and PASSWORD must be set for admin authentication");
    }

    adminProfilePromise = bcrypt.hash(password, 12).then((passwordHash) => ({
      username,
      password: passwordHash,
      role: "admin",
    }));
  }

  return adminProfilePromise;
}

export function getAdminCookieOptions() {
  const isProduction = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" as const : "lax" as const,
    path: "/",
  };
}

export async function loginAdmin(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const profile = await getAdminProfile();
    const username = req.body?.username;
    const password = req.body?.password;
    const passwordMatches =
      typeof password === "string" &&
      Buffer.byteLength(password, "utf8") <= 72 &&
      await bcrypt.compare(password, profile.password);

    if (typeof username !== "string" || username !== profile.username || !passwordMatches) {
      res.status(401).json({
        ok: false,
        data: null,
        error: "Invalid username or password",
      });
      return;
    }

    const token = jwt.sign(
      { role: profile.role },
      getJwtSecret(),
      {
        algorithm: "HS256",
        audience: TOKEN_AUDIENCE,
        // 10 days
        expiresIn: TOKEN_LIFETIME_SECONDS,
        issuer: TOKEN_ISSUER,
        subject: profile.username,
      },
    );

    res.cookie(COOKIE_NAME, token, {
      ...getAdminCookieOptions(),
      maxAge: TOKEN_LIFETIME_SECONDS * 1000,
    });
    res.status(200).json({
      ok: true,
      data: {
        admin: { username: profile.username, role: profile.role },
      },
      error: null,
    });
  } catch (error) {
    next(error);
  }
}

export async function requireAdmin(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const token = req.cookies?.[COOKIE_NAME];
    if (typeof token !== "string") {
      res.status(401).json({
        ok: false,
        data: null,
        error: "Admin authentication required",
      });
      return;
    }

    const payload = jwt.verify(token, getJwtSecret(), {
      algorithms: ["HS256"],
      audience: TOKEN_AUDIENCE,
      issuer: TOKEN_ISSUER,
    }) as JwtPayload;
    const profile = await getAdminProfile();

    if (payload.sub !== profile.username || payload.role !== "admin") {
      res.status(401).json({
        ok: false,
        data: null,
        error: "Admin authentication required",
      });
      return;
    }

    req.admin = { username: profile.username, role: profile.role };
    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError || error instanceof jwt.TokenExpiredError) {
      res.status(401).json({
        ok: false,
        data: null,
        error: "Admin authentication required",
      });
      return;
    }
    next(error);
  }
}

export function requireTrustedOrigin(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const origin = req.get("origin");
  const allowedOrigins = [
    process.env.CLIENT_ORIGIN || "https://rs-frames.vercel.app",
    ...(process.env.NODE_ENV === "production" ? [] : ["http://localhost:5173"]),
  ];

  if (!origin || !allowedOrigins.includes(origin)) {
    res.status(403).json({
      ok: false,
      data: null,
      error: "Request origin is not allowed",
    });
    return;
  }

  next();
}

export function requireAdminForWrites(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) {
    next();
    return;
  }

  requireTrustedOrigin(req, res, (error?: unknown) => {
    if (error) {
      next(error);
      return;
    }
    void requireAdmin(req, res, next);
  });
}

export const adminCookieName = COOKIE_NAME;
