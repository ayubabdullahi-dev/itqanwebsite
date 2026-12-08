import { Router } from "express";
import { z } from "zod";

import { partnerInputSchema } from "@itqaan/shared";

import type { Env } from "../config/env.js";
import type { PrismaClient } from "../generated/prisma/client.js";
import { currentUser, requireAuth, requireRole } from "../middleware/auth.js";
import { validate, validated } from "../middleware/validate.js";
import type { PartnerService } from "./partners.service.js";

const PUBLIC_CACHE = "public, max-age=60";
const idParams = z.object({ id: z.string().regex(/^[a-z0-9]{10,40}$/, "Invalid id") });

export function publicPartnersRouter({ partners }: { partners: PartnerService }) {
  const router = Router();
  router.get("/", async (_req, res) => {
    res.set("Cache-Control", PUBLIC_CACHE).json({ items: await partners.listPublished() });
  });
  return router;
}

export function adminPartnersRouter({ partners, db, env }: { partners: PartnerService; db: PrismaClient; env: Env }) {
  const router = Router();
  router.use(requireAuth(db, env), requireRole("ADMIN", "EDITOR"));

  router.get("/", async (_req, res) => {
    res.set("Cache-Control", "no-store").json({ items: await partners.listAdmin() });
  });

  const createSchemas = { body: partnerInputSchema };
  router.post("/", validate(createSchemas), async (_req, res) => {
    res.status(201).json({ item: await partners.create(validated(res, createSchemas).body, currentUser(res).id) });
  });

  const updateSchemas = { params: idParams, body: partnerInputSchema };
  router.put("/:id", validate(updateSchemas), async (_req, res) => {
    const { params, body } = validated(res, updateSchemas);
    res.json({ item: await partners.update(params.id, body, currentUser(res).id) });
  });

  const deleteSchemas = { params: idParams };
  router.delete("/:id", requireRole("ADMIN"), validate(deleteSchemas), async (_req, res) => {
    await partners.delete(validated(res, deleteSchemas).params.id, currentUser(res).id);
    res.status(204).end();
  });

  return router;
}