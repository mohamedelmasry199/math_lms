import { useState } from "react";
import {
  useListExamResults,
  useListExams,
  useCreateExamResult,
  useListStudents,
  getListExamResultsQueryKey,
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
import { Plus, Trophy } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function ExamResults() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [examFilter, setExamFilter] = useState<string>("all");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ examId: "", studentId: "", score: "" });

  const params = examFilter !== "all" ? { examId: parseInt(examFilter) } : undefined;
  const { data: results = [], isLoading } = useListExamResults(params);
  const { data: exams = [] } = useListExams({});
  const { data: students = [] } = useListStudents({});
  const create = useCreateExamResult();

  function handleSubmit() {
    if (!form.examId || !form.studentId || form.score === "") {
      toast({ title: "Fill in all fields", variant: "destructive" });
      return;
    }
    create.mutate(
      { data: { examId: parseInt(form.examId), studentId: parseInt(form.studentId), score: parseFloat(form.score) } },
      {
        onSuccess: () => {
          toast({ title: "Result entered" });
          queryClient.invalidateQueries({ queryKey: getListExamResultsQueryKey() });
          setOpen(false);
          setForm({ examId: "", studentId: "", score: "" });
        },
        onError: () => toast({ title: "Failed to save result", variant: "destructive" }),
      }
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Exam Results</h1>
          <p className="text-muted-foreground">View and enter student scores.</p>
        </div>
        <Button onClick={() => setOpen(true)} className="gap-2">
          <Plus size={16} /> Enter Result
        </Button>
      </div>

      <div className="flex gap-4">
        <Select value={examFilter} onValueChange={setExamFilter}>
          <SelectTrigger className="w-[250px]">
            <SelectValue placeholder="All exams" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Exams</SelectItem>
            {exams.map((e) => (
              <SelectItem key={e.id} value={String(e.id)}>
                {e.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Student</TableHead>
              <TableHead>Exam</TableHead>
              <TableHead>Score</TableHead>
              <TableHead>Result</TableHead>
              <TableHead>Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5} className="py-10">
                  <Skeleton className="h-8 w-full" />
                </TableCell>
              </TableRow>
            ) : results.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-10 text-muted-foreground">
                  <Trophy className="mx-auto mb-2 h-8 w-8 opacity-30" />
                  No results recorded yet
                </TableCell>
              </TableRow>
            ) : (
              results.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-medium">{r.studentName}</TableCell>
                  <TableCell>{r.examTitle}</TableCell>
                  <TableCell>
                    <span className="font-bold">{r.score}</span>
                    {r.totalMarks ? <span className="text-muted-foreground text-sm"> / {r.totalMarks}</span> : null}
                  </TableCell>
                  <TableCell>
                    <Badge className={r.passed ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}>
                      {r.passed ? "Passed" : "Failed"}
                    </Badge>
                  </TableCell>
                  <TableCell>{new Date(r.createdAt).toLocaleDateString()}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Enter Exam Result</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1">
              <Label>Exam *</Label>
              <Select value={form.examId} onValueChange={(v) => setForm({ ...form, examId: v })}>
                <SelectTrigger><SelectValue placeholder="Select exam" /></SelectTrigger>
                <SelectContent>
                  {exams.map((e) => (
                    <SelectItem key={e.id} value={String(e.id)}>{e.title}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Student *</Label>
              <Select value={form.studentId} onValueChange={(v) => setForm({ ...form, studentId: v })}>
                <SelectTrigger><SelectValue placeholder="Select student" /></SelectTrigger>
                <SelectContent>
                  {students.map((s) => (
                    <SelectItem key={s.id} value={String(s.id)}>{s.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Score *</Label>
              <Input type="number" value={form.score} onChange={(e) => setForm({ ...form, score: e.target.value })} placeholder="Enter score" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleSubmit} disabled={create.isPending}>
              {create.isPending ? "Saving..." : "Save Result"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
