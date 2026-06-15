import { Router } from "express";
import { db } from "@workspace/db";
import { leadsTable } from "@workspace/db";
import { eq, ilike, or } from "drizzle-orm";

const router = Router();

function leadToResponse(lead: typeof leadsTable.$inferSelect) {
  return {
    id: lead.id,
    name: lead.name,
    phone: lead.phone,
    email: lead.email ?? null,
    stage: lead.stage,
    source: lead.source,
    notes: lead.notes ?? null,
    followUpAt: lead.followUpAt?.toISOString() ?? null,
    convertedStudentId: lead.convertedStudentId ?? null,
    createdAt: lead.createdAt.toISOString(),
  };
}

router.get("/", async (req, res) => {
  const { stage, search } = req.query as { stage?: string; search?: string };
  let leads = await db.select().from(leadsTable).orderBy(leadsTable.createdAt);
  if (stage) leads = leads.filter(l => l.stage === stage);
  if (search) {
    const q = search.toLowerCase();
    leads = leads.filter(l => l.name.toLowerCase().includes(q) || l.phone.includes(q));
  }
  return res.json(leads.map(leadToResponse));
});

router.post("/", async (req, res) => {
  const { name, phone, email, stage, source, notes, followUpAt } = req.body;
  if (!name || !phone || !source) return res.status(400).json({ error: "name, phone, source required" });
  const [lead] = await db.insert(leadsTable).values({
    name, phone, email: email ?? null, stage: stage ?? "new", source,
    notes: notes ?? null, followUpAt: followUpAt ? new Date(followUpAt) : null,
  }).returning();
  return res.status(201).json(leadToResponse(lead));
});

router.patch("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const updates: any = {};
  const fields = ["name","phone","email","stage","notes"];
  for (const f of fields) if (req.body[f] !== undefined) updates[f] = req.body[f];
  if (req.body.followUpAt !== undefined) updates.followUpAt = req.body.followUpAt ? new Date(req.body.followUpAt) : null;
  const [lead] = await db.update(leadsTable).set(updates).where(eq(leadsTable.id, id)).returning();
  if (!lead) return res.status(404).json({ error: "Lead not found" });
  return res.json(leadToResponse(lead));
});

router.delete("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.delete(leadsTable).where(eq(leadsTable.id, id));
  return res.status(204).send();
});

export default router;
