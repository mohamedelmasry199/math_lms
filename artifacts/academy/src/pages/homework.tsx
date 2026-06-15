import { useState } from "react";
import {
  useListHomework,
  useListGrades,
  useCreateHomework,
  getListHomeworkQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, BookOpen } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Homework() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [gradeFilter, setGradeFilter] = useState<string>("all");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", gradeId: "", dueDate: "" });

  const params = gradeFilter !== "all" ? { gradeId: parseInt(gradeFilter) } : undefined;
  const { data: homework = [], isLoading } = useListHomework(params);
  const { data: grades = [] } = useListGrades();
  const create = useCreateHomework();

  function handleSubmit() {
    if (!form.title || !form.gradeId) {
      toast({ title: "Fill in required fields", variant: "destructive" });
      return;
    }
    create.mutate(
      { data: { title: form.title, description: form.description, gradeId: parseInt(form.gradeId), dueDate: form.dueDate || new Date(Date.now() + 7 * 86400000).toISOString() } },
      {
        onSuccess: () => {
          toast({ title: "Homework assigned" });
          queryClient.invalidateQueries({ queryKey: getListHomeworkQueryKey() });
          setOpen(false);
          setForm({ title: "", description: "", gradeId: "", dueDate: "" });
        },
        onError: () => toast({ title: "Failed to create homework", variant: "destructive" }),
      }
    );
  }

  const isDueSoon = (due: string) => {
    const diff = new Date(due).getTime() - Date.now();
    return diff > 0 && diff < 3 * 86400000;
  };

  const isOverdue = (due: string) => new Date(due).getTime() < Date.now();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Homework</h1>
          <p className="text-muted-foreground">Assign and track homework for each grade.</p>
        </div>
        <Button onClick={() => setOpen(true)} className="gap-2">
          <Plus size={16} /> Assign Homework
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
              <SelectItem key={g.id} value={String(g.id)}>{g.name}</SelectItem>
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
              <TableHead>Description</TableHead>
              <TableHead>Due Date</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={5} className="py-10"><Skeleton className="h-8 w-full" /></TableCell></TableRow>
            ) : homework.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-10 text-muted-foreground">
                  <BookOpen className="mx-auto mb-2 h-8 w-8 opacity-30" />
                  No homework assigned yet
                </TableCell>
              </TableRow>
            ) : (
              homework.map((hw) => (
                <TableRow key={hw.id}>
                  <TableCell className="font-medium">{hw.title}</TableCell>
                  <TableCell>{hw.gradeName}</TableCell>
                  <TableCell className="max-w-[250px] truncate text-muted-foreground text-sm">{hw.description || "-"}</TableCell>
                  <TableCell>
                    {hw.dueDate ? (
                      <span className={isOverdue(hw.dueDate) ? "text-red-600 font-medium" : isDueSoon(hw.dueDate) ? "text-yellow-600 font-medium" : ""}>
                        {new Date(hw.dueDate).toLocaleDateString()}
                        {isOverdue(hw.dueDate) ? " (overdue)" : isDueSoon(hw.dueDate) ? " (due soon)" : ""}
                      </span>
                    ) : (
                      "-"
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge variant={hw.isPublished ? "default" : "secondary"}>
                      {hw.isPublished ? "Published" : "Draft"}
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
          <DialogHeader><DialogTitle>Assign Homework</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1">
              <Label>Title *</Label>
              <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Homework title" />
            </div>
            <div className="space-y-1">
              <Label>Grade *</Label>
              <Select value={form.gradeId} onValueChange={(v) => setForm({ ...form, gradeId: v })}>
                <SelectTrigger><SelectValue placeholder="Select grade" /></SelectTrigger>
                <SelectContent>
                  {grades.map((g) => <SelectItem key={g.id} value={String(g.id)}>{g.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Description</Label>
              <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Instructions for students..." rows={3} />
            </div>
            <div className="space-y-1">
              <Label>Due Date</Label>
              <Input type="datetime-local" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleSubmit} disabled={create.isPending}>{create.isPending ? "Saving..." : "Assign"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
