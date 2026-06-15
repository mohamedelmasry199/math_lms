import { Router } from "express";
import { db } from "@workspace/db";
import {
  studentsTable, subscriptionsTable, paymentsTable, leadsTable,
  attendanceTable, examsTable, lessonsTable, gradesTable, activityLogTable,
} from "@workspace/db";
import { eq, gte, count, and, desc } from "drizzle-orm";
import { sql } from "drizzle-orm";

const router = Router();

router.get("/stats", async (_req, res) => {
  const [{ totalStudents }] = await db.select({ totalStudents: count() }).from(studentsTable);
  const [{ activeStudents }] = await db.select({ activeStudents: count() }).from(studentsTable).where(eq(studentsTable.status, "active"));
  const [{ activeSubscriptions }] = await db.select({ activeSubscriptions: count() }).from(subscriptionsTable).where(eq(subscriptionsTable.status, "active"));
  const [{ expiredSubscriptions }] = await db.select({ expiredSubscriptions: count() }).from(subscriptionsTable).where(eq(subscriptionsTable.status, "expired"));
  
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthlyPayments = await db.select().from(paymentsTable)
    .where(and(eq(paymentsTable.status, "approved"), gte(paymentsTable.createdAt, startOfMonth)));
  const monthlyRevenue = monthlyPayments.reduce((s, p) => s + parseFloat(p.amount as string), 0);
  
  const pendingPaymentsList = await db.select().from(paymentsTable).where(eq(paymentsTable.status, "pending"));
  const pendingPaymentAmount = pendingPaymentsList.reduce((s, p) => s + parseFloat(p.amount as string), 0);
  
  const [{ totalLeads }] = await db.select({ totalLeads: count() }).from(leadsTable);
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const [{ newLeads }] = await db.select({ newLeads: count() }).from(leadsTable).where(gte(leadsTable.createdAt, sevenDaysAgo));
  
  const allAttendance = await db.select().from(attendanceTable);
  const attendanceRate = allAttendance.length
    ? Math.round((allAttendance.filter(a => a.status === "present").length / allAttendance.length) * 100)
    : 0;
  
  const [{ upcomingExams }] = await db.select({ upcomingExams: count() }).from(examsTable).where(gte(examsTable.scheduledAt, now));
  const [{ totalLessons }] = await db.select({ totalLessons: count() }).from(lessonsTable);
  const [{ totalGrades }] = await db.select({ totalGrades: count() }).from(gradesTable);

  return res.json({
    totalStudents: Number(totalStudents),
    activeStudents: Number(activeStudents),
    activeSubscriptions: Number(activeSubscriptions),
    expiredSubscriptions: Number(expiredSubscriptions),
    monthlyRevenue,
    pendingPayments: pendingPaymentsList.length,
    pendingPaymentAmount,
    totalLeads: Number(totalLeads),
    newLeads: Number(newLeads),
    attendanceRate,
    upcomingExams: Number(upcomingExams),
    totalLessons: Number(totalLessons),
    totalGrades: Number(totalGrades),
  });
});

router.get("/revenue", async (req, res) => {
  const months = parseInt((req.query.months as string) ?? "6");
  const result: { month: string; revenue: number; payments: number }[] = [];
  const now = new Date();
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const end = new Date(d.getFullYear(), d.getMonth() + 1, 1);
    const payments = await db.select().from(paymentsTable)
      .where(and(eq(paymentsTable.status, "approved"), gte(paymentsTable.createdAt, d)));
    const monthPayments = payments.filter(p => p.createdAt < end);
    result.push({
      month: d.toLocaleString("en", { month: "short", year: "2-digit" }),
      revenue: monthPayments.reduce((s, p) => s + parseFloat(p.amount as string), 0),
      payments: monthPayments.length,
    });
  }
  return res.json(result);
});

router.get("/attendance-summary", async (_req, res) => {
  const grades = await db.select().from(gradesTable);
  const result = await Promise.all(grades.map(async (grade) => {
    const students = await db.select().from(studentsTable).where(eq(studentsTable.gradeId, grade.id));
    const studentIds = students.map(s => s.id);
    if (!studentIds.length) return { gradeId: grade.id, gradeName: grade.name, presentRate: 0, absentRate: 0, lateRate: 0, totalSessions: 0 };
    const attendance = await db.select().from(attendanceTable);
    const gradeAttendance = attendance.filter(a => studentIds.includes(a.studentId));
    const total = gradeAttendance.length;
    if (!total) return { gradeId: grade.id, gradeName: grade.name, presentRate: 0, absentRate: 0, lateRate: 0, totalSessions: 0 };
    return {
      gradeId: grade.id,
      gradeName: grade.name,
      presentRate: Math.round((gradeAttendance.filter(a => a.status === "present").length / total) * 100),
      absentRate: Math.round((gradeAttendance.filter(a => a.status === "absent").length / total) * 100),
      lateRate: Math.round((gradeAttendance.filter(a => a.status === "late").length / total) * 100),
      totalSessions: total,
    };
  }));
  return res.json(result);
});

router.get("/recent-activity", async (_req, res) => {
  const activities = await db.select().from(activityLogTable).orderBy(desc(activityLogTable.createdAt)).limit(20);
  return res.json(activities.map(a => ({
    id: a.id,
    type: a.type,
    message: a.message,
    meta: a.meta ?? null,
    createdAt: a.createdAt.toISOString(),
  })));
});

router.get("/subscription-breakdown", async (_req, res) => {
  const [{ active }] = await db.select({ active: count() }).from(subscriptionsTable).where(eq(subscriptionsTable.status, "active"));
  const [{ expired }] = await db.select({ expired: count() }).from(subscriptionsTable).where(eq(subscriptionsTable.status, "expired"));
  const [{ pending }] = await db.select({ pending: count() }).from(subscriptionsTable).where(eq(subscriptionsTable.status, "pending"));
  const [{ cancelled }] = await db.select({ cancelled: count() }).from(subscriptionsTable).where(eq(subscriptionsTable.status, "cancelled"));
  return res.json({
    active: Number(active),
    expired: Number(expired),
    pending: Number(pending),
    cancelled: Number(cancelled),
  });
});

export default router;
