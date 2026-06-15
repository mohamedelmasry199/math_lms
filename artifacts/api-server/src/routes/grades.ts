import { Router } from "express";
import { db } from "@workspace/db";
import { gradesTable, studentsTable } from "@workspace/db";
import { eq, count } from "drizzle-orm";

const router = Router();

router.get("/", async (_req, res) => {
  const grades = await db.select().from(gradesTable).orderBy(gradesTable.order);
  const result = await Promise.all(grades.map(async (g) => {
    const [{ value }] = await db.select({ value: count() }).from(studentsTable).where(eq(studentsTable.gradeId, g.id));
    return {
      id: g.id,
      name: g.name,
      description: g.description ?? null,
      order: g.order,
      studentCount: Number(value),
    };
  }));
  return res.json(result);
});

router.post("/", async (req, res) => {
  const { name, description, order } = req.body;
  if (!name) return res.status(400).json({ error: "name required" });
  const [grade] = await db.insert(gradesTable).values({ name, description, order: order ?? 0 }).returning();
  return res.status(201).json({ ...grade, description: grade.description ?? null, studentCount: 0 });
});

router.patch("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const { name, description, order } = req.body;
  const updates: Partial<typeof gradesTable.$inferInsert> = {};
  if (name !== undefined) updates.name = name;
  if (description !== undefined) updates.description = description;
  if (order !== undefined) updates.order = order;
  const [grade] = await db.update(gradesTable).set(updates).where(eq(gradesTable.id, id)).returning();
  if (!grade) return res.status(404).json({ error: "Grade not found" });
  const [{ value }] = await db.select({ value: count() }).from(studentsTable).where(eq(studentsTable.gradeId, grade.id));
  return res.json({ ...grade, description: grade.description ?? null, studentCount: Number(value) });
});

router.delete("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.delete(gradesTable).where(eq(gradesTable.id, id));
  return res.status(204).send();
});

export default router;
