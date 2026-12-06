import { Router, type ErrorRequestHandler } from "express";
import multer from "multer";
import { z } from "zod";

import { MEDIA_RULES, mediaListQuerySchema, updateMediaSchema, uploadMediaFieldsSchema } from "@itqaan/shared";

import type { Env } from "../config/env.js";
import type { PrismaClient } from "../generated/prisma/client.js";
import { HttpError } from "../lib/http-error.js";
import { currentUser, requireAuth, requireRole } from "../middleware/auth.js";
import { validate, validated } from "../middleware/validate.js";
import type { MediaService } from "./media.service.js";

const idParams = z.object({ id: z.string().regex(/^[a-z0-9]{10,40}$/, "Invalid id") });

/** The largest allowed upload of any purpose; each purpose's own limit is checked after. */
const MAX_UPLOAD_BYTES = Math.max(...Object.values(MEDIA_RULES).map((r) => r.maxBytes));

/**
 * /api/admin/media: the media library. Editors and admins can upload and
 * manage content images; only admins can upload logos.
 */
export function mediaRouter({ service, db, env }: { service: MediaService; db: PrismaClient; env: Env }) {
  const router = Router();
  router.use(requireAuth(db, env), requireRole("ADMIN", "EDITOR"));

  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_UPLOAD_BYTES, files: 1, fields: 5, fieldSize: 2048, parts: 8 },
  }).single("file");

  router.post("/", upload, async (req, res) => {
    if (!req.file) throw HttpError.badRequest('Attach an image in the "file" field');
    const fields = uploadMediaFieldsSchema.parse(req.body ?? {});
    const user = currentUser(res);
    if (fields.purpose === "LOGO" && user.role !== "ADMIN") throw HttpError.forbidden("Only administrators can upload logos");
    const item = await service.upload(
      { buffer: req.file.buffer, originalName: req.file.originalname },
      { altText: fields.altText, purpose: fields.purpose, userId: user.id }
    );
    res.status(201).json({ item });
  });

  const listSchemas = { query: mediaListQuerySchema };
  router.get("/", validate(listSchemas), async (_req, res) => {
    res.set("Cache-Control", "no-store").json(await service.list(validated(res, listSchemas).query));
  });

  const idSchemas = { params: idParams };
  router.get("/:id", validate(idSchemas), async (_req, res) => {
    const id = validated(res, idSchemas).params.id;
    res.set("Cache-Control", "no-store").json({ item: await service.get(id), usedBy: await service.usages(id) });
  });

  const patchSchemas = { params: idParams, body: updateMediaSchema };
  router.patch("/:id", validate(patchSchemas), async (_req, res) => {
    const { params, body } = validated(res, patchSchemas);
    res.json({ item: await service.updateAltText(params.id, body.altText) });
  });

  router.delete("/:id", validate(idSchemas), async (_req, res) => {
    await service.delete(validated(res, idSchemas).params.id, currentUser(res).id);
    res.status(204).end();
  });

  /** Upload limits from multer become clear API errors. */
  const multerErrors: ErrorRequestHandler = (err, _req, _res, next) => {
    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return next(new HttpError(413, "file_too_large", `The file is too large. Allowed: ${MEDIA_RULES.CONTENT.label}.`));
      }
      return next(HttpError.badRequest("Send one image in the \"file\" field"));
    }
    next(err);
  };
  router.use(multerErrors);

  return router;
}
