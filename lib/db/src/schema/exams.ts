import { pgTable, serial, integer, text, numeric, boolean, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { gradesTable } from "./grades";
import { studentsTable } from "./students";

export const examTypeEnum = pgEnum("exam_type", ["mcq", "essay", "assignment"]);

export const examsTable = pgTable("exams", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  gradeId: integer("grade_id").notNull().references(() => gradesTable.id, { onDelete: "cascade" }),
  type: examTypeEnum("type").notNull().default("mcq"),
  totalMarks: numeric("total_marks", { precision: 6, scale: 2 }).notNull(),
  passingMarks: numeric("passing_marks", { precision: 6, scale: 2 }),
  durationMinutes: integer("duration_minutes"),
  scheduledAt: timestamp("scheduled_at").notNull(),
  isPublished: boolean("is_published").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const examResultsTable = pgTable("exam_results", {
  id: serial("id").primaryKey(),
  examId: integer("exam_id").notNull().references(() => examsTable.id, { onDelete: "cascade" }),
  studentId: integer("student_id").notNull().references(() => studentsTable.id, { onDelete: "cascade" }),
  score: numeric("score", { precision: 6, scale: 2 }).notNull(),
  feedback: text("feedback"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertExamSchema = createInsertSchema(examsTable).omit({ id: true, createdAt: true, updatedAt: true });
export const insertExamResultSchema = createInsertSchema(examResultsTable).omit({ id: true, createdAt: true });
export type InsertExam = z.infer<typeof insertExamSchema>;
export type Exam = typeof examsTable.$inferSelect;
export type InsertExamResult = z.infer<typeof insertExamResultSchema>;
export type ExamResult = typeof examResultsTable.$inferSelect;
