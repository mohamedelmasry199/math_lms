import { Router } from "express";
import { db } from "@workspace/db";
import { announcementsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";

const router = Router();

function announcementToResponse(a: typeof announcementsTable.$inferSelect) {
  return {
    id: a.id,
    title: a.title,
    content: a.content,
    audience: a.audience,
    isPinned: a.isPinned,
    createdAt: a.createdAt.toISOString(),
  };
}

router.get("/", async (_req, res) => {
  const announcements = await db.select().from(announcementsTable).orderBy(desc(announcementsTable.isPinned), desc(announcementsTable.createdAt));
  return res.json(announcements.map(announcementToResponse));
});

router.post("/", async (req, res) => {
  const { title, content, audience, isPinned } = req.body;
  if (!title || !content || !audience) return res.status(400).json({ error: "title, content, audience required" });
  const [a] = await db.insert(announcementsTable).values({
    title, content, audience, isPinned: isPinned ?? false,
  }).returning();
  return res.status(201).json(announcementToResponse(a));
});

router.patch("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const updates: any = {};
  if (req.body.title !== undefined) updates.title = req.body.title;
  if (req.body.content !== undefined) updates.content = req.body.content;
  if (req.body.audience !== undefined) updates.audience = req.body.audience;
  if (req.body.isPinned !== undefined) updates.isPinned = req.body.isPinned;
  const [a] = await db.update(announcementsTable).set(updates).where(eq(announcementsTable.id, id)).returning();
  if (!a) return res.status(404).json({ error: "Announcement not found" });
  return res.json(announcementToResponse(a));
});

router.delete("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.delete(announcementsTable).where(eq(announcementsTable.id, id));
  return res.status(204).send();
});

export default router;
