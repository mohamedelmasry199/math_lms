import { Router } from "express";
import { db } from "@workspace/db";
import { paymentsTable, studentsTable, usersTable, activityLogTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

async function paymentToResponse(p: typeof paymentsTable.$inferSelect) {
  const [student] = await db.select().from(studentsTable).where(eq(studentsTable.id, p.studentId));
  let studentName: string | null = null;
  if (student) {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, student.userId));
    studentName = user?.name ?? null;
  }
  return {
    id: p.id,
    studentId: p.studentId,
    studentName,
    subscriptionId: p.subscriptionId ?? null,
    amount: parseFloat(p.amount as string),
    method: p.method,
    status: p.status,
    receiptUrl: p.receiptUrl ?? null,
    notes: p.notes ?? null,
    verifiedBy: p.verifiedBy ?? null,
    verifiedAt: p.verifiedAt?.toISOString() ?? null,
    createdAt: p.createdAt.toISOString(),
  };
}

router.get("/", async (req, res) => {
  const { studentId, status } = req.query as { studentId?: string; status?: string };
  let payments = await db.select().from(paymentsTable).orderBy(paymentsTable.createdAt);
  if (studentId) payments = payments.filter(p => p.studentId === parseInt(studentId));
  if (status) payments = payments.filter(p => p.status === status);
  return res.json(await Promise.all(payments.map(paymentToResponse)));
});

router.post("/", async (req, res) => {
  const { studentId, subscriptionId, amount, method, receiptUrl, notes } = req.body;
  if (!studentId || amount === undefined || !method) return res.status(400).json({ error: "studentId, amount, method required" });
  const [payment] = await db.insert(paymentsTable).values({
    studentId, subscriptionId: subscriptionId ?? null, amount: String(amount),
    method, status: "pending", receiptUrl: receiptUrl ?? null, notes: notes ?? null,
  }).returning();
  await db.insert(activityLogTable).values({
    type: "payment_submitted",
    message: `Payment of ${amount} EGP submitted`,
    meta: String(studentId),
  });
  return res.status(201).json(await paymentToResponse(payment));
});

router.patch("/:id/verify", async (req, res) => {
  const id = parseInt(req.params.id);
  const { status, notes } = req.body;
  if (!status) return res.status(400).json({ error: "status required" });
  const updates: any = { status, notes: notes ?? null };
  if (status === "approved") updates.verifiedAt = new Date();
  const [payment] = await db.update(paymentsTable).set(updates).where(eq(paymentsTable.id, id)).returning();
  if (!payment) return res.status(404).json({ error: "Payment not found" });
  await db.insert(activityLogTable).values({
    type: "payment_verified",
    message: `Payment ${status === "approved" ? "approved" : "rejected"}`,
    meta: String(id),
  });
  return res.json(await paymentToResponse(payment));
});

export default router;
