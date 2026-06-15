import { Router } from "express";
import { db } from "@workspace/db";
import { homeworkTable, gradesTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

async function hwToResponse(hw: typeof homeworkTable.$inferSelect) {
  const [grade] = await db.select().from(gradesTable).where(eq(gradesTable.id, hw.gradeId));
  return {
    id: hw.id,
    title: hw.title,
    description: hw.description ?? null,
    gradeId: hw.gradeId,
    gradeName: grade?.name ?? null,
    dueDate: hw.dueDate.toISOString(),
    isPublished: hw.isPublished,
    submissionCount: 0,
    createdAt: hw.createdAt.toISOString(),
  };
}

router.get("/", async (req, res) => {
  const { gradeId } = req.query as { gradeId?: string };
  let hw = await db.select().from(homeworkTable).orderBy(homeworkTable.dueDate);
  if (gradeId) hw = hw.filter(h => h.gradeId === parseInt(gradeId));
  return res.json(await Promise.all(hw.map(hwToResponse)));
});

router.post("/", async (req, res) => {
  const { title, description, gradeId, dueDate, isPublished } = req.body;
  if (!title || !gradeId || !dueDate) return res.status(400).json({ error: "title, gradeId, dueDate required" });
  const [hw] = await db.insert(homeworkTable).values({
    title, description: description ?? null, gradeId, dueDate: new Date(dueDate), isPublished: isPublished ?? false,
  }).returning();
  return res.status(201).json(await hwToResponse(hw));
});

router.patch("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const updates: any = {};
  if (req.body.title !== undefined) updates.title = req.body.title;
  if (req.body.description !== undefined) updates.description = req.body.description;
  if (req.body.dueDate !== undefined) updates.dueDate = new Date(req.body.dueDate);
  if (req.body.isPublished !== undefined) updates.isPublished = req.body.isPublished;
  const [hw] = await db.update(homeworkTable).set(updates).where(eq(homeworkTable.id, id)).returning();
  if (!hw) return res.status(404).json({ error: "Homework not found" });
  return res.json(await hwToResponse(hw));
});

router.delete("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.delete(homeworkTable).where(eq(homeworkTable.id, id));
  return res.status(204).send();
});

export default router;
