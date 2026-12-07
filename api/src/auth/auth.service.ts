import { randomUUID } from "node:crypto";

import type { AuthSession, AuthUser, ThemePreferenceValue } from "@itqaan/shared";

import type { Env } from "../config/env.js";
import type { PrismaClient } from "../generated/prisma/client.js";
import { HttpError } from "../lib/http-error.js";
import type { Logger } from "../lib/logger.js";
import { burnPasswordCheck, hashPassword, verifyPassword } from "./password.js";
import { createRefreshToken, hashRefreshToken, signAccessToken } from "./tokens.js";

/** Consecutive failed sign-ins before an account is locked, and for how long. */
export const MAX_FAILED_LOGINS = 5;
export const LOCK_MINUTES = 15;
/**
 * A rotated refresh token may be presented again for this long without being
 * treated as theft: parallel requests from the dashboard can refresh at the
 * same moment. Older reuse revokes the whole session family.
 */
export const REUSE_GRACE_SECONDS = 20;

export type ClientMeta = { ip?: string | undefined; userAgent?: string | undefined };

type UserRow = {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "EDITOR";
  themePreference: ThemePreferenceValue;
  tokenVersion: number;
  lastLoginAt: Date | null;
};

export function toAuthUser(user: UserRow): AuthUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    themePreference: user.themePreference,
    lastLoginAt: user.lastLoginAt?.toISOString() ?? null,
  };
}

const INVALID_CREDENTIALS = () => new HttpError(401, "invalid_credentials", "Email or password is incorrect");
const INVALID_REFRESH = () => new HttpError(401, "invalid_refresh_token", "Your session has ended. Please sign in again.");

export class AuthService {
  constructor(
    private readonly db: PrismaClient,
    private readonly env: Pick<Env, "JWT_SECRET" | "ACCESS_TOKEN_TTL_SECONDS" | "REFRESH_TOKEN_TTL_DAYS">,
    private readonly logger: Logger
  ) {}

  async login(email: string, password: string, meta: ClientMeta): Promise<AuthSession> {
    const user = await this.db.user.findUnique({ where: { email } });
    if (!user) {
      await burnPasswordCheck(password);
      this.logger.info({ event: "login_failed", reason: "unknown_email" }, "Sign-in failed");
      throw INVALID_CREDENTIALS();
    }

    const passwordOk = await verifyPassword(password, user.passwordHash);
    if (!passwordOk) {
      const failed = user.failedLogins + 1;
      const lock = failed >= MAX_FAILED_LOGINS;
      await this.db.user.update({
        where: { id: user.id },
        data: {
          failedLogins: lock ? 0 : failed,
          ...(lock ? { lockedUntil: new Date(Date.now() + LOCK_MINUTES * 60_000) } : {}),
        },
      });
      this.logger.warn({ event: "login_failed", userId: user.id, reason: "bad_password", locked: lock }, "Sign-in failed");
      throw INVALID_CREDENTIALS();
    }

    // Only someone who knows the password learns about locks or deactivation,
    // so these messages don't reveal which emails have accounts.
    if (user.lockedUntil && user.lockedUntil > new Date()) {
      throw new HttpError(423, "account_locked", `Too many failed attempts. Try again after ${LOCK_MINUTES} minutes.`);
    }
    if (!user.isActive) {
      throw new HttpError(403, "account_disabled", "This account has been disabled. Contact an administrator.");
    }

    const updated = await this.db.user.update({
      where: { id: user.id },
      data: { failedLogins: 0, lockedUntil: null, lastLoginAt: new Date() },
    });
    this.logger.info({ event: "login_succeeded", userId: user.id }, "Signed in");
    return this.issueSession(updated, randomUUID(), meta);
  }

  async refresh(refreshToken: string, meta: ClientMeta): Promise<AuthSession> {
    const stored = await this.db.refreshToken.findUnique({
      where: { tokenHash: hashRefreshToken(refreshToken) },
      include: { user: true },
    });
    if (!stored) throw INVALID_REFRESH();

    if (stored.revokedAt) {
      const ageSeconds = (Date.now() - stored.revokedAt.getTime()) / 1000;
      const concurrent = stored.replacedById !== null && ageSeconds <= REUSE_GRACE_SECONDS;
      if (!concurrent) {
        // An old token was replayed: assume it was stolen and end that session everywhere.
        await this.db.refreshToken.updateMany({
          where: { familyId: stored.familyId, revokedAt: null },
          data: { revokedAt: new Date() },
        });
        this.logger.warn({ event: "refresh_token_reuse", userId: stored.userId, familyId: stored.familyId }, "Refresh token reuse detected; session revoked");
        throw INVALID_REFRESH();
      }
    }
    if (stored.expiresAt <= new Date() || !stored.user.isActive) throw INVALID_REFRESH();

    const session = await this.issueSession(stored.user, stored.familyId, meta);
    if (!stored.revokedAt) {
      const next = await this.db.refreshToken.findUniqueOrThrow({
        where: { tokenHash: hashRefreshToken(session.refreshToken) },
        select: { id: true },
      });
      await this.db.refreshToken.update({
        where: { id: stored.id },
        data: { revokedAt: new Date(), replacedById: next.id },
      });
    }
    return session;
  }

  /** Ends one session. Always succeeds, even for unknown tokens. */
  async logout(refreshToken: string): Promise<void> {
    await this.db.refreshToken.updateMany({
      where: { tokenHash: hashRefreshToken(refreshToken), revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  /** Ends every session of a user: refresh tokens revoked, access tokens invalidated. */
  async logoutEverywhere(userId: string): Promise<void> {
    await this.db.$transaction([
      this.db.user.update({ where: { id: userId }, data: { tokenVersion: { increment: 1 } } }),
      this.db.refreshToken.updateMany({ where: { userId, revokedAt: null }, data: { revokedAt: new Date() } }),
    ]);
  }

  async updatePreferences(userId: string, themePreference: ThemePreferenceValue): Promise<AuthUser> {
    const user = await this.db.user.update({ where: { id: userId }, data: { themePreference } });
    return toAuthUser(user);
  }

  async updateAccount(userId: string, input: { name?: string; email?: string; currentPassword: string }): Promise<AuthUser> {
    const user = await this.db.user.findUniqueOrThrow({ where: { id: userId } });
    if (!(await verifyPassword(input.currentPassword, user.passwordHash))) {
      await burnPasswordCheck(input.currentPassword);
      throw INVALID_CREDENTIALS();
    }
    const data: { name?: string; email?: string; tokenVersion?: { increment: number } } = {};
    if (input.name !== undefined) data.name = input.name;
    if (input.email !== undefined && input.email !== user.email) {
      data.email = input.email;
      data.tokenVersion = { increment: 1 };
    }
    try {
      const updated = await this.db.$transaction(async (tx) => {
        const row = await tx.user.update({ where: { id: userId }, data });
        if (data.tokenVersion) {
          await tx.refreshToken.updateMany({ where: { userId, revokedAt: null }, data: { revokedAt: new Date() } });
        }
        return row;
      });
      return toAuthUser(updated);
    } catch (error) {
      if (error && typeof error === "object" && "code" in error && error.code === "P2002") {
        throw new HttpError(409, "email_taken", "That email address is already in use.");
      }
      throw error;
    }
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void> {
    const user = await this.db.user.findUniqueOrThrow({ where: { id: userId } });
    if (!(await verifyPassword(currentPassword, user.passwordHash))) {
      await burnPasswordCheck(currentPassword);
      throw INVALID_CREDENTIALS();
    }
    const passwordHash = await hashPassword(newPassword);
    await this.db.$transaction([
      this.db.user.update({
        where: { id: userId },
        data: { passwordHash, failedLogins: 0, lockedUntil: null, tokenVersion: { increment: 1 } },
      }),
      this.db.refreshToken.updateMany({ where: { userId, revokedAt: null }, data: { revokedAt: new Date() } }),
    ]);
  }

  private async issueSession(user: UserRow, familyId: string, meta: ClientMeta): Promise<AuthSession> {
    const access = await signAccessToken(
      { sub: user.id, role: user.role, tv: user.tokenVersion },
      this.env.JWT_SECRET,
      this.env.ACCESS_TOKEN_TTL_SECONDS
    );
    const refresh = createRefreshToken();
    const refreshExpiresAt = new Date(Date.now() + this.env.REFRESH_TOKEN_TTL_DAYS * 86_400_000);
    await this.db.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash: refresh.hash,
        familyId,
        expiresAt: refreshExpiresAt,
        userAgent: meta.userAgent?.slice(0, 300) ?? null,
        ipAddress: meta.ip?.slice(0, 64) ?? null,
      },
    });
    return {
      user: toAuthUser(user),
      accessToken: access.token,
      accessTokenExpiresAt: access.expiresAt.toISOString(),
      refreshToken: refresh.token,
      refreshTokenExpiresAt: refreshExpiresAt.toISOString(),
    };
  }
}
