import { randomBytes } from "node:crypto";

/**
 * Random lower-case id for media (used in the record and the file name).
 * 20 base-36 characters from 128 random bits: unguessable, URL- and
 * file-name-safe, and unique without a database round trip.
 */
export function createId(): string {
  const n = BigInt(`0x${randomBytes(16).toString("hex")}`);
  return n.toString(36).padStart(25, "0").slice(-25);
}
