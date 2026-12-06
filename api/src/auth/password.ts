import bcrypt from "bcryptjs";

/** bcrypt work factor (Phase 0 §11). ~250 ms per hash on a typical server. */
export const BCRYPT_COST = 12;

export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_COST);
}

export function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

let dummyHash: Promise<string> | null = null;

/**
 * Compares against a throwaway hash when the email doesn't exist, so a failed
 * sign-in takes the same time either way and response timing can't reveal
 * which emails have accounts.
 */
export async function burnPasswordCheck(password: string): Promise<void> {
  dummyHash ??= bcrypt.hash("itqaan-timing-equaliser", BCRYPT_COST);
  await bcrypt.compare(password, await dummyHash);
}
