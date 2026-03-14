import jwt from "jsonwebtoken";
import type { Request, Response, NextFunction } from "express";
import { getEnv } from "./env";

export type AuthUser = {
  id: string;
  email: string;
  role: string;
};

type JwtPayload = AuthUser;

const cookieName = "session";

export function signSession(user: AuthUser) {
  const env = getEnv();
  return jwt.sign(user, env.JWT_SECRET, { expiresIn: "7d" });
}

export function clearSession(res: Response) {
  res.clearCookie(cookieName);
}

export function setSessionCookie(res: Response, token: string) {
  res.cookie(cookieName, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: false,
    path: "/",
    maxAge: 1000 * 60 * 60 * 24 * 7,
  });
}

export function getSessionUser(req: Request): AuthUser | null {
  const env = getEnv();
  const raw = (req.cookies?.[cookieName] as string | undefined) ?? "";
  if (!raw) return null;
  try {
    const decoded = jwt.verify(raw, env.JWT_SECRET) as JwtPayload;
    return decoded;
  } catch {
    return null;
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const user = getSessionUser(req);
  if (!user) {
    res.status(401).json({ error: "UNAUTHORIZED" });
    return;
  }
  (req as Request & { user: AuthUser }).user = user;
  next();
}

