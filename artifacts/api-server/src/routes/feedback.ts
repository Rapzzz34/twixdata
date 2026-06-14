import { Router, type IRouter } from "express";
import { db, userFeedbackTable } from "@workspace/db";
import { desc, eq } from "drizzle-orm";
import { requireAuth, optionalAuth } from "../middlewares/auth";
import { z } from "zod";

const CreateFeedbackBody = z.object({
  message: z.string().min(1).max(2000),
  imageUrl: z.string().url().optional(),
});

const UpdateStatusBody = z.object({
  status: z.enum(["new", "read", "resolved"]),
});

const router: IRouter = Router();

router.post("/feedback", optionalAuth, async (req, res): Promise<void> => {
  const parsed = CreateFeedbackBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [row] = await db.insert(userFeedbackTable).values({
    userId: req.user?.id ?? null,
    username: req.user?.username ?? null,
    message: parsed.data.message,
    imageUrl: parsed.data.imageUrl ?? null,
  }).returning();

  res.status(201).json({ id: row.id, status: row.status, createdAt: row.createdAt.toISOString() });
});

router.get("/admin/feedback", requireAuth, async (req, res): Promise<void> => {
  if (req.user?.role !== "admin") {
    res.status(403).json({ error: "Forbidden" });
    return;
  }

  const rows = await db.select().from(userFeedbackTable)
    .orderBy(desc(userFeedbackTable.createdAt));

  res.json(rows.map(r => ({
    id: r.id,
    userId: r.userId,
    username: r.username,
    message: r.message,
    imageUrl: r.imageUrl,
    status: r.status,
    createdAt: r.createdAt.toISOString(),
  })));
});

router.put("/admin/feedback/:id/status", requireAuth, async (req, res): Promise<void> => {
  if (req.user?.role !== "admin") {
    res.status(403).json({ error: "Forbidden" });
    return;
  }

  const id = Number(req.params.id);
  const parsed = UpdateStatusBody.safeParse(req.body);
  if (!parsed.success || isNaN(id)) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }

  await db.update(userFeedbackTable).set({ status: parsed.data.status }).where(eq(userFeedbackTable.id, id));
  res.json({ success: true });
});

export default router;
