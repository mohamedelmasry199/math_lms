import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable, studentsTable, gradesTable, subscriptionsTable, paymentsTable, attendanceTable, examResultsTable, examsTable } from "@workspace/db";
import { eq, ilike, or, and, count, avg, sum } from "drizzle-orm";
import { hashPassword } from "./auth";

const router = Router();

async function buildStudentResponse(student: typeof studentsTable.$inferSelect) {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, student.userId));
  let gradeName: string | null = null;
  if (student.gradeId) {
    const [grade] = await db.select().from(gradesTable).where(eq(gradesTable.id, student.gradeId));
    gradeName = grade?.name ?? null;
  }
  return {
    id: student.id,
    userId: student.userId,
    name: user?.name ?? "",
    email: user?.email ?? "",
    phone: student.phone ?? null,
    parentPhone: student.parentPhone ?? null,
    gradeId: student.gradeId ?? null,
    gradeName,
    status: student.status,
    address: student.address ?? null,
    notes: student.notes ?? null,
    createdAt: student.createdAt.toISOString(),
  };
}

router.get("/", async (req, res) => {
  const { search, gradeId, status } = req.query as { search?: string; gradeId?: string; status?: string };
  let students = await db.select().from(studentsTable);
  const result = await Promise.all(students.map(buildStudentResponse));
  let filtered = result;
  if (gradeId) filtered = filtered.filter(s => s.gradeId === parseInt(gradeId));
  if (status) filtered = filtered.filter(s => s.status === status);
  if (search) {
    const q = search.toLowerCase();
    filtered = filtered.filter(s =>
      s.name.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q) ||
      (s.phone ?? "").includes(q)
    );
  }
  return res.json(filtered);
});

router.post("/", async (req, res) => {
  const { name, email, password, phone, parentPhone, gradeId, address, notes } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: "name, email, password required" });
  const [user] = await db.insert(usersTable).values({
    name, email, passwordHash: hashPassword(password), role: "student", isActive: true,
  }).returning();
  const [student] = await db.insert(studentsTable).values({
    userId: user.id,
    phone: phone ?? null,
    parentPhone: parentPhone ?? null,
    gradeId: gradeId ?? null,
    address: address ?? null,
    notes: notes ?? null,
    status: "active",
  }).returning();
  return res.status(201).json(await buildStudentResponse(student));
});

router.get("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [student] = await db.select().from(studentsTable).where(eq(studentsTable.id, id));
  if (!student) return res.status(404).json({ error: "Student not found" });
  return res.json(await buildStudentResponse(student));
});

router.patch("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const { name, phone, parentPhone, gradeId, status, address, notes } = req.body;
  const [student] = await db.select().from(studentsTable).where(eq(studentsTable.id, id));
  if (!student) return res.status(404).json({ error: "Student not found" });
  if (name) await db.update(usersTable).set({ name }).where(eq(usersTable.id, student.userId));
  const updates: Partial<typeof studentsTable.$inferInsert> = {};
  if (phone !== undefined) updates.phone = phone;
  if (parentPhone !== undefined) updates.parentPhone = parentPhone;
  if (gradeId !== undefined) updates.gradeId = gradeId;
  if (status !== undefined) updates.status = status;
  if (address !== undefined) updates.address = address;
  if (notes !== undefined) updates.notes = notes;
  const [updated] = await db.update(studentsTable).set(updates).where(eq(studentsTable.id, id)).returning();
  return res.json(await buildStudentResponse(updated));
});

router.delete("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [student] = await db.select().from(studentsTable).where(eq(studentsTable.id, id));
  if (!student) return res.status(404).json({ error: "Student not found" });
  await db.delete(studentsTable).where(eq(studentsTable.id, id));
  await db.delete(usersTable).where(eq(usersTable.id, student.userId));
  return res.status(204).send();
});

router.get("/:id/summary", async (req, res) => {
  const id = parseInt(req.params.id);
  const [student] = await db.select().from(studentsTable).where(eq(studentsTable.id, id));
  if (!student) return res.status(404).json({ error: "Student not found" });

  const attendance = await db.select().from(attendanceTable).where(eq(attendanceTable.studentId, id));
  const attendanceRate = attendance.length
    ? (attendance.filter(a => a.status === "present").length / attendance.length) * 100
    : 0;

  const results = await db.select().from(examResultsTable).where(eq(examResultsTable.studentId, id));
  const examAverage = results.length
    ? results.reduce((sum, r) => sum + parseFloat(r.score as string), 0) / results.length
    : 0;

  const [activeSub] = await db.select().from(subscriptionsTable)
    .where(and(eq(subscriptionsTable.studentId, id), eq(subscriptionsTable.status, "active")));

  const pendingPayments = await db.select().from(paymentsTable)
    .where(and(eq(paymentsTable.studentId, id), eq(paymentsTable.status, "pending")));
  const approvedPayments = await db.select().from(paymentsTable)
    .where(and(eq(paymentsTable.studentId, id), eq(paymentsTable.status, "approved")));
  const totalPaid = approvedPayments.reduce((s, p) => s + parseFloat(p.amount as string), 0);

  return res.json({
    studentId: id,
    attendanceRate: Math.round(attendanceRate),
    examAverage: Math.round(examAverage * 10) / 10,
    activeSubscription: !!activeSub,
    subscriptionExpiresAt: activeSub?.endDate?.toISOString() ?? null,
    pendingPayments: pendingPayments.length,
    totalPaid,
  });
});

export default router;
