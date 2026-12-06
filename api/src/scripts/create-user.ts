/**
 * Create a staff account, or reset its password, from the command line.
 * This is how the first administrator is created (there is no public sign-up).
 *
 *   npm run user:create -w @itqaan/api -- --email admin@itqanict.com --name "Admin Name" [--role ADMIN|EDITOR]
 *   npm run user:create -w @itqaan/api -- --email admin@itqanict.com --reset-password
 *
 * The password is read from the ITQAAN_USER_PASSWORD environment variable or
 * asked for interactively (input hidden). It is never accepted as an argument,
 * so it can't end up in shell history.
 */
import { existsSync } from "node:fs";
import { parseArgs } from "node:util";
import { createInterface } from "node:readline";

import { ROLES, emailSchema, passwordSchema, type Role } from "@itqaan/shared";

import { hashPassword } from "../auth/password.js";
import { createPrisma } from "../lib/prisma.js";

if (existsSync(".env")) process.loadEnvFile(".env");

const { values } = parseArgs({
  options: {
    email: { type: "string" },
    name: { type: "string" },
    role: { type: "string", default: "ADMIN" },
    "reset-password": { type: "boolean", default: false },
  },
});

function fail(message: string): never {
  console.error(`✖ ${message}`);
  process.exit(1);
}

function askHidden(question: string): Promise<string> {
  return new Promise((resolve) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    const write = (rl as unknown as { _writeToOutput: (s: string) => void })._writeToOutput;
    (rl as unknown as { _writeToOutput: (s: string) => void })._writeToOutput = (s) => {
      if (s.includes(question)) write.call(rl, s);
      else if (s !== "\r\n" && s !== "\n") write.call(rl, "*");
    };
    rl.question(question, (answer) => {
      rl.close();
      process.stdout.write("\n");
      resolve(answer);
    });
  });
}

async function readPassword(): Promise<string> {
  const fromEnv = process.env.ITQAAN_USER_PASSWORD;
  const password = fromEnv ?? (await askHidden("Password (min 12 characters): "));
  const checked = passwordSchema.safeParse(password);
  if (!checked.success) fail(checked.error.issues[0]?.message ?? "Invalid password");
  if (!fromEnv && (await askHidden("Repeat password: ")) !== password) fail("Passwords do not match");
  return password;
}

const url = process.env.DATABASE_URL ?? fail("DATABASE_URL is not set (api/.env)");
const email = emailSchema.safeParse(values.email ?? "");
if (!email.success) fail("Give a valid --email");
const role = values.role?.toUpperCase() as Role;
if (!ROLES.includes(role)) fail(`--role must be one of ${ROLES.join(", ")}`);

const db = createPrisma(url);
try {
  const existing = await db.user.findUnique({ where: { email: email.data } });
  if (values["reset-password"]) {
    if (!existing) fail(`No account for ${email.data}`);
    const passwordHash = await hashPassword(await readPassword());
    // New password ends every existing session and clears any lock.
    await db.$transaction([
      db.user.update({
        where: { id: existing.id },
        data: { passwordHash, failedLogins: 0, lockedUntil: null, tokenVersion: { increment: 1 } },
      }),
      db.refreshToken.updateMany({ where: { userId: existing.id, revokedAt: null }, data: { revokedAt: new Date() } }),
    ]);
    console.log(`✔ Password reset for ${email.data}; all their sessions were signed out.`);
  } else {
    if (existing) fail(`${email.data} already exists (use --reset-password to change its password)`);
    const name = values.name?.trim();
    if (!name || name.length < 2) fail('Give the person\'s --name, e.g. --name "Amina Hassan"');
    const user = await db.user.create({
      data: { email: email.data, name, role, passwordHash: await hashPassword(await readPassword()) },
    });
    console.log(`✔ Created ${user.role} ${user.email} (${user.id})`);
  }
} finally {
  await db.$disconnect();
}
