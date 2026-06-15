import { Router } from "express";
import { db } from "@workspace/db";
import { lessonsTable, gradesTable } from "@workspace/db";
import { eq, ilike, and } from "drizzle-orm";

const router = Router();

async function lessonToResponse(lesson: typeof lessonsTable.$inferSelect) {
  let gradeName: string | null = null;
  if (lesson.gradeId) {
    const [grade] = await db.select().from(gradesTable).where(eq(gradesTable.id, lesson.gradeId));
    gradeName = grade?.name ?? null;
  }
  return {
    id: lesson.id,
    title: lesson.title,
    description: lesson.description ?? null,
    gradeId: lesson.gradeId,
    gradeName,
    videoUrl: lesson.videoUrl ?? null,
    videoType: lesson.videoType ?? null,
    duration: lesson.duration ?? null,
    order: lesson.order,
    isPublished: lesson.isPublished,
    createdAt: lesson.createdAt.toISOString(),
  };
}

router.get("/", async (req, res) => {
  const { gradeId, search } = req.query as { gradeId?: string; search?: string };
  let lessons = gradeId
    ? await db.select().from(lessonsTable).where(eq(lessonsTable.gradeId, parseInt(gradeId))).orderBy(lessonsTable.order)
    : await db.select().from(lessonsTable).orderBy(lessonsTable.order);
  const result = await Promise.all(lessons.map(lessonToResponse));
  const filtered = search
    ? result.filter(l => l.title.toLowerCase().includes(search.toLowerCase()))
    : result;
  return res.json(filtered);
});

router.post("/", async (req, res) => {
  const { title, description, gradeId, videoUrl, videoType, duration, order, isPublished } = req.body;
  if (!title || !gradeId) return res.status(400).json({ error: "title and gradeId required" });
  const [lesson] = await db.insert(lessonsTable).values({
    title, description: description ?? null, gradeId, videoUrl: videoUrl ?? null,
    videoType: videoType ?? null, duration: duration ?? null, order: order ?? 0,
    isPublished: isPublished ?? false,
  }).returning();
  return res.status(201).json(await lessonToResponse(lesson));
});

router.get("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [lesson] = await db.select().from(lessonsTable).where(eq(lessonsTable.id, id));
  if (!lesson) return res.status(404).json({ error: "Lesson not found" });
  return res.json(await lessonToResponse(lesson));
});

router.patch("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const updates: Partial<typeof lessonsTable.$inferInsert> = {};
  const fields = ["title","description","videoUrl","videoType","duration","order","isPublished"];
  for (const f of fields) if (req.body[f] !== undefined) (updates as any)[f] = req.body[f];
  const [lesson] = await db.update(lessonsTable).set(updates).where(eq(lessonsTable.id, id)).returning();
  if (!lesson) return res.status(404).json({ error: "Lesson not found" });
  return res.json(await lessonToResponse(lesson));
});

router.delete("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.delete(lessonsTable).where(eq(lessonsTable.id, id));
  return res.status(204).send();
});

export default router;
