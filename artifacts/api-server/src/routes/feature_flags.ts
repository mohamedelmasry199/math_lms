import { Router } from "express";
import { db } from "@workspace/db";
import { featureFlagsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/", async (_req, res) => {
  const flags = await db.select().from(featureFlagsTable).orderBy(featureFlagsTable.key);
  return res.json(flags.map(f => ({
    key: f.key,
    label: f.label,
    description: f.description ?? null,
    enabled: f.enabled,
  })));
});

router.patch("/:key", async (req, res) => {
  const { key } = req.params;
  const { enabled } = req.body;
  if (enabled === undefined) return res.status(400).json({ error: "enabled required" });
  const [flag] = await db.update(featureFlagsTable)
    .set({ enabled, updatedAt: new Date() })
    .where(eq(featureFlagsTable.key, key))
    .returning();
  if (!flag) return res.status(404).json({ error: "Feature flag not found" });
  return res.json({ key: flag.key, label: flag.label, description: flag.description ?? null, enabled: flag.enabled });
});

export default router;
