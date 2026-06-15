import { pgTable, serial, integer, text, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { studentsTable } from "./students";

export const leadStageEnum = pgEnum("lead_stage", ["new", "contacted", "interested", "trial", "paid", "lost"]);
export const leadSourceEnum = pgEnum("lead_source", ["website", "whatsapp", "facebook", "manual"]);

export const leadsTable = pgTable("leads", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  email: text("email"),
  stage: leadStageEnum("stage").notNull().default("new"),
  source: leadSourceEnum("source").notNull().default("manual"),
  notes: text("notes"),
  followUpAt: timestamp("follow_up_at"),
  convertedStudentId: integer("converted_student_id").references(() => studentsTable.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertLeadSchema = createInsertSchema(leadsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertLead = z.infer<typeof insertLeadSchema>;
export type Lead = typeof leadsTable.$inferSelect;
