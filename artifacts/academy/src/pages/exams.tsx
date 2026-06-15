import { useState } from "react";
import {
  useListExams,
  useListGrades,
  useCreateExam,
  getListExamsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, BookOpen } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const TYPE_COLORS: Record<string, string> = {
  mcq: "bg-blue-100 text-blue-800",
  essay: "bg-purple-100 text-purple-800",
  assignment: "bg-orange-100 text-orange-800",
};

export default function Exams() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [gradeFilter, setGradeFilter] = useState<string>("all");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    title: "",
    gradeId: "",
    type: "mcq" as "mcq" | "essay" | "assignment",
    totalMarks: 100,
    passingMarks: 60,
    durationMinutes: 60,
    scheduledAt: "",
  });

  const params = gradeFilter !== "all" ? { gradeId: parseInt(gradeFilter) } : undefined;
  const { data: exams = [], isLoading } = useListExams(params);
  const { data: grades = [] } = useListGrades();
  const create = useCreateExam();

  function handleSubmit() {
    if (!form.title || !form.gradeId) {
      toast({ title: "Fill in required fields", variant: "destructive" });
      return;
    }
    create.mutate(
      {
        data: {
          title: form.title,
          gradeId: parseInt(form.gradeId),
          type: form.type,
          totalMarks: form.totalMarks,
          passingMarks: form.passingMarks,
          durationMinutes: form.durationMinutes,
          scheduledAt: form.scheduledAt || new Date().toISOString(),
        },
      },
      {
        onSuccess: () => {
          toast({ title: "Exam created" });
          queryClient.invalidateQueries({ queryKey: getListExamsQueryKey() });
          setOpen(false);
          setForm({ title: "", gradeId: "", type: "mcq", totalMarks: 100, passingMarks: 60, durationMinutes: 60, scheduledAt: "" });
        },
        onError: () => toast({ title: "Failed to create exam", variant: "destructive" }),
      }
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Exams</h1>
          <p className="text-muted-foreground">Create and manage student assessments.</p>
        </div>
        <Button onClick={() => setOpen(true)} className="gap-2">
          <Plus size={16} /> New Exam
        </Button>
      </div>

      <div className="flex gap-4">
        <Select value={gradeFilter} onValueChange={setGradeFilter}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="All grades" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Grades</SelectItem>
            {grades.map((g) => (
              <SelectItem key={g.id} value={String(g.id)}>
                {g.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Grade</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Marks</TableHead>
              <TableHead>Duration</TableHead>
              <TableHead>Scheduled</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={7} className="py-10">
                  <Skeleton className="h-8 w-full" />
                </TableCell>
              </TableRow>
            ) : exams.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-10 text-muted-foreground">
                  <BookOpen className="mx-auto mb-2 h-8 w-8 opacity-30" />
                  No exams found
                </TableCell>
              </TableRow>
            ) : (
              exams.map((exam) => (
                <TableRow key={exam.id}>
                  <TableCell className="font-medium">{exam.title}</TableCell>
                  <TableCell>{exam.gradeName}</TableCell>
                  <TableCell>
                    <Badge className={TYPE_COLORS[exam.type] ?? ""}>{exam.type.toUpperCase()}</Badge>
                  </TableCell>
                  <TableCell>
                    {exam.totalMarks} ({exam.passingMarks} to pass)
                  </TableCell>
                  <TableCell>{exam.durationMinutes} min</TableCell>
                  <TableCell>
                    {exam.scheduledAt ? new Date(exam.scheduledAt).toLocaleDateString() : "-"}
                  </TableCell>
                  <TableCell>
                    <Badge variant={exam.isPublished ? "default" : "secondary"}>
                      {exam.isPublished ? "Published" : "Draft"}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Create Exam</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1">
              <Label>Title *</Label>
              <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Exam title" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>Grade *</Label>
                <Select value={form.gradeId} onValueChange={(v) => setForm({ ...form, gradeId: v })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select grade" />
                  </SelectTrigger>
                  <SelectContent>
                    {grades.map((g) => (
                      <SelectItem key={g.id} value={String(g.id)}>
                        {g.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Type</Label>
                <Select value={form.type} onValueChange={(v: "mcq" | "essay" | "assignment") => setForm({ ...form, type: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="mcq">MCQ</SelectItem>
                    <SelectItem value="essay">Essay</SelectItem>
                    <SelectItem value="assignment">Assignment</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-1">
                <Label>Total Marks</Label>
                <Input type="number" value={form.totalMarks} onChange={(e) => setForm({ ...form, totalMarks: parseInt(e.target.value) })} />
              </div>
              <div className="space-y-1">
                <Label>Passing Marks</Label>
                <Input type="number" value={form.passingMarks} onChange={(e) => setForm({ ...form, passingMarks: parseInt(e.target.value) })} />
              </div>
              <div className="space-y-1">
                <Label>Duration (min)</Label>
                <Input type="number" value={form.durationMinutes} onChange={(e) => setForm({ ...form, durationMinutes: parseInt(e.target.value) })} />
              </div>
            </div>
            <div className="space-y-1">
              <Label>Scheduled Date & Time</Label>
              <Input type="datetime-local" value={form.scheduledAt} onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleSubmit} disabled={create.isPending}>
              {create.isPending ? "Creating..." : "Create Exam"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
