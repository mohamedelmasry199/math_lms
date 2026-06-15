import { Router } from "express";
import { db } from "@workspace/db";
import { attendanceTable, studentsTable, lessonsTable, usersTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router = Router();

async function attendanceToResponse(a: typeof attendanceTable.$inferSelect) {
  const [student] = await db.select().from(studentsTable).where(eq(studentsTable.id, a.studentId));
  let studentName: string | null = null;
  if (student) {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, student.userId));
    studentName = user?.name ?? null;
  }
  const [lesson] = await db.select().from(lessonsTable).where(eq(lessonsTable.id, a.lessonId));
  return {
    id: a.id,
    studentId: a.studentId,
    studentName,
    lessonId: a.lessonId,
    lessonTitle: lesson?.title ?? null,
    status: a.status,
    date: a.date,
    notes: a.notes ?? null,
    createdAt: a.createdAt.toISOString(),
  };
}

router.get("/", async (req, res) => {
  const { studentId, lessonId, date } = req.query as { studentId?: string; lessonId?: string; date?: string };
  let records = await db.select().from(attendanceTable);
  if (studentId) records = records.filter(r => r.studentId === parseInt(studentId));
  if (lessonId) records = records.filter(r => r.lessonId === parseInt(lessonId));
  if (date) records = records.filter(r => r.date === date);
  return res.json(await Promise.all(records.map(attendanceToResponse)));
});

router.post("/", async (req, res) => {
  const { studentId, lessonId, status, date, notes } = req.body;
  if (!studentId || !lessonId || !status || !date) return res.status(400).json({ error: "studentId, lessonId, status, date required" });
  const [record] = await db.insert(attendanceTable).values({
    studentId, lessonId, status, date, notes: notes ?? null,
  }).returning();
  return res.status(201).json(await attendanceToResponse(record));
});

router.post("/bulk", async (req, res) => {
  const { lessonId, date, records } = req.body;
  if (!lessonId || !date || !records?.length) return res.status(400).json({ error: "lessonId, date, records required" });
  const inserted = await db.insert(attendanceTable).values(
    records.map((r: { studentId: number; status: string }) => ({
      studentId: r.studentId, lessonId, status: r.status, date, notes: null,
    }))
  ).returning();
  return res.status(201).json(await Promise.all(inserted.map(attendanceToResponse)));
});

export default router;
