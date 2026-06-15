---
name: Generated hook call signatures
description: Correct calling conventions for Orval-generated list/query hooks and BulkAttendanceInput shape
---

## List hooks — params as first arg directly

List hooks accept optional params as the FIRST argument directly (not wrapped in `{ params }`).

WRONG:
```ts
useListExams({ params: { gradeId: 1 } })
useListExamResults({ params: { examId: 5 } })
useListHomework({ params: { gradeId: 2 } })
```

CORRECT:
```ts
useListExams({ gradeId: 1 })
useListExamResults({ examId: 5 })
useListHomework({ gradeId: 2 })
// Or with undefined to fetch all:
useListExams(undefined)
```

## BulkAttendanceInput shape

`lessonId` and `date` are TOP-LEVEL fields, NOT inside each record item. Record items only have `{ studentId, status }`.

```ts
useBulkAttendance().mutate({
  data: {
    lessonId: 3,
    date: "2026-06-15",
    records: [
      { studentId: 1, status: "present" },
      { studentId: 2, status: "absent" },
    ]
  }
})
```

## useGetStudent / useGetStudentSummary — query options

These hooks accept `(id: number, options?)` where options type requires `queryKey` in `query` (TanStack Query v5 quirk). Simplest approach: omit options entirely and just pass the id. Since these are only called on the detail page where id is always defined, `enabled` guard is unnecessary.

```ts
// Safe to call without options on a detail page
const { data: student } = useGetStudent(studentId);
```
