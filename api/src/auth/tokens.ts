import { createHash, randomBytes } from "node:crypto";

import { SignJWT, jwtVerify, errors as joseErrors } from "jose";

import type { Role } from "@itqaan/shared";

const ISSUER = "itqaan-api";
const AUDIENCE = "itqaan-admin";
const ALGORITHM = "HS256";

export type AccessClaims = {
  /** User id */
  sub: string;
  role: Role;
  /** User.tokenVersion at sign-in; a mismatch means the token was revoked. */
  tv: number;
};

const key = (secret: string) => new TextEncoder().encode(secret);

export async function signAccessToken(claims: AccessClaims, secret: string, ttlSeconds: number) {
  const expiresAt = new Date(Date.now() + ttlSeconds * 1000);
  const token = await new SignJWT({ role: claims.role, tv: claims.tv })
    .setProtectedHeader({ alg: ALGORITHM, typ: "JWT" })
    .setSubject(claims.sub)
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(Math.floor(expiresAt.getTime() / 1000))
    .sign(key(secret));
  return { token, expiresAt };
}

export class InvalidTokenError extends Error {
  constructor(public readonly reason: "expired" | "invalid") {
    super(reason === "expired" ? "Access token has expired" : "Access token is invalid");
  }
}

/** Verifies signature, algorithm, issuer, audience and expiry. */
export async function verifyAccessToken(token: string, secret: string): Promise<AccessClaims> {
  try {
    const { payload } = await jwtVerify(token, key(secret), {
      algorithms: [ALGORITHM],
      issuer: ISSUER,
      audience: AUDIENCE,
    });
    const { sub, role, tv } = payload;
    if (typeof sub !== "string" || (role !== "ADMIN" && role !== "EDITOR") || typeof tv !== "number") {
      throw new InvalidTokenError("invalid");
    }
    return { sub, role, tv };
  } catch (error) {
    if (error instanceof InvalidTokenError) throw error;
    throw new InvalidTokenError(error instanceof joseErrors.JWTExpired ? "expired" : "invalid");
  }
}

/** A refresh token: 256 random bits for the client, only its SHA-256 hash is stored. */
export function createRefreshToken() {
  const token = randomBytes(32).toString("base64url");
  return { token, hash: hashRefreshToken(token) };
}

export function hashRefreshToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}
