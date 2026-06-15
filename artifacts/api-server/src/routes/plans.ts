import { Router } from "express";
import { db } from "@workspace/db";
import { plansTable, subscriptionsTable } from "@workspace/db";
import { eq, count } from "drizzle-orm";

const router = Router();

async function planToResponse(plan: typeof plansTable.$inferSelect) {
  const [{ value }] = await db.select({ value: count() }).from(subscriptionsTable)
    .where(eq(subscriptionsTable.planId, plan.id));
  return {
    id: plan.id,
    name: plan.name,
    description: plan.description ?? null,
    price: parseFloat(plan.price as string),
    durationDays: plan.durationDays,
    isActive: plan.isActive,
    features: plan.features ?? [],
    subscriberCount: Number(value),
    createdAt: plan.createdAt.toISOString(),
  };
}

router.get("/", async (_req, res) => {
  const plans = await db.select().from(plansTable);
  return res.json(await Promise.all(plans.map(planToResponse)));
});

router.post("/", async (req, res) => {
  const { name, description, price, durationDays, isActive, features } = req.body;
  if (!name || price === undefined || !durationDays) return res.status(400).json({ error: "name, price, durationDays required" });
  const [plan] = await db.insert(plansTable).values({
    name, description: description ?? null, price: String(price), durationDays,
    isActive: isActive ?? true, features: features ?? [],
  }).returning();
  return res.status(201).json(await planToResponse(plan));
});

router.patch("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const updates: any = {};
  if (req.body.name !== undefined) updates.name = req.body.name;
  if (req.body.description !== undefined) updates.description = req.body.description;
  if (req.body.price !== undefined) updates.price = String(req.body.price);
  if (req.body.durationDays !== undefined) updates.durationDays = req.body.durationDays;
  if (req.body.isActive !== undefined) updates.isActive = req.body.isActive;
  if (req.body.features !== undefined) updates.features = req.body.features;
  const [plan] = await db.update(plansTable).set(updates).where(eq(plansTable.id, id)).returning();
  if (!plan) return res.status(404).json({ error: "Plan not found" });
  return res.json(await planToResponse(plan));
});

router.delete("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.delete(plansTable).where(eq(plansTable.id, id));
  return res.status(204).send();
});

export default router;
