import { Router } from "express";
import { db } from "@workspace/db";
import { examsTable, examResultsTable, gradesTable, studentsTable, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

async function examToResponse(exam: typeof examsTable.$inferSelect) {
  const [grade] = await db.select().from(gradesTable).where(eq(gradesTable.id, exam.gradeId));
  return {
    id: exam.id,
    title: exam.title,
    description: exam.description ?? null,
    gradeId: exam.gradeId,
    gradeName: grade?.name ?? null,
    type: exam.type,
    totalMarks: parseFloat(exam.totalMarks as string),
    passingMarks: exam.passingMarks ? parseFloat(exam.passingMarks as string) : null,
    durationMinutes: exam.durationMinutes ?? null,
    scheduledAt: exam.scheduledAt.toISOString(),
    isPublished: exam.isPublished,
    createdAt: exam.createdAt.toISOString(),
  };
}

async function resultToResponse(r: typeof examResultsTable.$inferSelect) {
  const [exam] = await db.select().from(examsTable).where(eq(examsTable.id, r.examId));
  const [student] = await db.select().from(studentsTable).where(eq(studentsTable.id, r.studentId));
  let studentName: string | null = null;
  if (student) {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, student.userId));
    studentName = user?.name ?? null;
  }
  const totalMarks = exam ? parseFloat(exam.totalMarks as string) : 100;
  const passingMarks = exam?.passingMarks ? parseFloat(exam.passingMarks as string) : totalMarks * 0.5;
  const score = parseFloat(r.score as string);
  return {
    id: r.id,
    examId: r.examId,
    examTitle: exam?.title ?? null,
    studentId: r.studentId,
    studentName,
    score,
    totalMarks,
    passed: score >= passingMarks,
    feedback: r.feedback ?? null,
    createdAt: r.createdAt.toISOString(),
  };
}

router.get("/", async (req, res) => {
  const { gradeId } = req.query as { gradeId?: string };
  let exams = await db.select().from(examsTable).orderBy(examsTable.scheduledAt);
  if (gradeId) exams = exams.filter(e => e.gradeId === parseInt(gradeId));
  return res.json(await Promise.all(exams.map(examToResponse)));
});

router.post("/", async (req, res) => {
  const { title, description, gradeId, type, totalMarks, passingMarks, durationMinutes, scheduledAt, isPublished } = req.body;
  if (!title || !gradeId || !totalMarks || !scheduledAt) return res.status(400).json({ error: "title, gradeId, totalMarks, scheduledAt required" });
  const [exam] = await db.insert(examsTable).values({
    title, description: description ?? null, gradeId, type: type ?? "mcq",
    totalMarks: String(totalMarks), passingMarks: passingMarks ? String(passingMarks) : null,
    durationMinutes: durationMinutes ?? null, scheduledAt: new Date(scheduledAt),
    isPublished: isPublished ?? false,
  }).returning();
  return res.status(201).json(await examToResponse(exam));
});

router.get("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [exam] = await db.select().from(examsTable).where(eq(examsTable.id, id));
  if (!exam) return res.status(404).json({ error: "Exam not found" });
  return res.json(await examToResponse(exam));
});

router.patch("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const updates: any = {};
  if (req.body.title !== undefined) updates.title = req.body.title;
  if (req.body.description !== undefined) updates.description = req.body.description;
  if (req.body.totalMarks !== undefined) updates.totalMarks = String(req.body.totalMarks);
  if (req.body.passingMarks !== undefined) updates.passingMarks = String(req.body.passingMarks);
  if (req.body.durationMinutes !== undefined) updates.durationMinutes = req.body.durationMinutes;
  if (req.body.scheduledAt !== undefined) updates.scheduledAt = new Date(req.body.scheduledAt);
  if (req.body.isPublished !== undefined) updates.isPublished = req.body.isPublished;
  const [exam] = await db.update(examsTable).set(updates).where(eq(examsTable.id, id)).returning();
  if (!exam) return res.status(404).json({ error: "Exam not found" });
  return res.json(await examToResponse(exam));
});

router.delete("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.delete(examsTable).where(eq(examsTable.id, id));
  return res.status(204).send();
});

router.get("/results/list", async (req, res) => {
  const { examId, studentId } = req.query as { examId?: string; studentId?: string };
  let results = await db.select().from(examResultsTable);
  if (examId) results = results.filter(r => r.examId === parseInt(examId));
  if (studentId) results = results.filter(r => r.studentId === parseInt(studentId));
  return res.json(await Promise.all(results.map(resultToResponse)));
});

router.post("/results", async (req, res) => {
  const { examId, studentId, score, feedback } = req.body;
  if (!examId || !studentId || score === undefined) return res.status(400).json({ error: "examId, studentId, score required" });
  const [result] = await db.insert(examResultsTable).values({
    examId, studentId, score: String(score), feedback: feedback ?? null,
  }).returning();
  return res.status(201).json(await resultToResponse(result));
});

export default router;
