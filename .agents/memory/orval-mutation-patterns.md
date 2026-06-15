---
name: Orval mutation hook patterns
description: How path-param mutations work in generated Orval hooks — params go in .mutate(), not at hook init
---

## The rule
Orval-generated mutation hooks that require path params (id, key, etc.) do NOT accept them at hook initialization. The path params are passed directly inside `.mutate()`.

**Why:** Orval generates mutation functions where the full variables object `{ id, data }` is passed at call-time, not pre-bound.

**How to apply:** Every time you call a mutation hook that operates on a specific resource by ID or key:

WRONG:
```ts
const update = useUpdateLead({ id: lead.id });
update.mutate({ data: { stage: "paid" } });
```

CORRECT:
```ts
const update = useUpdateLead();
update.mutate({ id: lead.id, data: { stage: "paid" } });
```

Confirmed examples in this codebase:
- `useUpdateLead()` → mutate `{ id, data }`
- `useUpdateFeatureFlag()` → mutate `{ key, data }`
- `useVerifyPayment()` → mutate `{ id, data }`
