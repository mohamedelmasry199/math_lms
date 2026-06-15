import { Router } from "express";
import { db } from "@workspace/db";
import { subscriptionsTable, studentsTable, plansTable, usersTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router = Router();

async function subToResponse(sub: typeof subscriptionsTable.$inferSelect) {
  const [student] = await db.select().from(studentsTable).where(eq(studentsTable.id, sub.studentId));
  let studentName: string | null = null;
  if (student) {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, student.userId));
    studentName = user?.name ?? null;
  }
  const [plan] = await db.select().from(plansTable).where(eq(plansTable.id, sub.planId));
  return {
    id: sub.id,
    studentId: sub.studentId,
    studentName,
    planId: sub.planId,
    planName: plan?.name ?? null,
    status: sub.status,
    startDate: sub.startDate.toISOString(),
    endDate: sub.endDate.toISOString(),
    createdAt: sub.createdAt.toISOString(),
  };
}

router.get("/", async (req, res) => {
  const { studentId, status } = req.query as { studentId?: string; status?: string };
  let subs = await db.select().from(subscriptionsTable);
  if (studentId) subs = subs.filter(s => s.studentId === parseInt(studentId));
  if (status) subs = subs.filter(s => s.status === status);
  return res.json(await Promise.all(subs.map(subToResponse)));
});

router.post("/", async (req, res) => {
  const { studentId, planId, startDate } = req.body;
  if (!studentId || !planId || !startDate) return res.status(400).json({ error: "studentId, planId, startDate required" });
  const [plan] = await db.select().from(plansTable).where(eq(plansTable.id, planId));
  if (!plan) return res.status(404).json({ error: "Plan not found" });
  const start = new Date(startDate);
  const end = new Date(start);
  end.setDate(end.getDate() + plan.durationDays);
  const [sub] = await db.insert(subscriptionsTable).values({
    studentId, planId, status: "active", startDate: start, endDate: end,
  }).returning();
  return res.status(201).json(await subToResponse(sub));
});

router.get("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [sub] = await db.select().from(subscriptionsTable).where(eq(subscriptionsTable.id, id));
  if (!sub) return res.status(404).json({ error: "Subscription not found" });
  return res.json(await subToResponse(sub));
});

router.patch("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const updates: any = {};
  if (req.body.status !== undefined) updates.status = req.body.status;
  if (req.body.endDate !== undefined) updates.endDate = new Date(req.body.endDate);
  const [sub] = await db.update(subscriptionsTable).set(updates).where(eq(subscriptionsTable.id, id)).returning();
  if (!sub) return res.status(404).json({ error: "Subscription not found" });
  return res.json(await subToResponse(sub));
});

export default router;
