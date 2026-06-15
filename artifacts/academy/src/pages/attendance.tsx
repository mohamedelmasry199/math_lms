import { useState } from "react";
import {
  useListAttendance,
  useListLessons,
  useListStudents,
  useBulkAttendance,
  getListAttendanceQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle, XCircle, Clock, Send } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const STATUS_COLORS: Record<string, string> = {
  present: "bg-green-100 text-green-800",
  absent: "bg-red-100 text-red-800",
  late: "bg-yellow-100 text-yellow-800",
};

export default function Attendance() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [selectedLesson, setSelectedLesson] = useState<string>("");
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split("T")[0]);
  const [studentStatuses, setStudentStatuses] = useState<Record<number, "present" | "absent" | "late">>({});

  const { data: lessons = [] } = useListLessons({});
  const { data: students = [] } = useListStudents({});
  const { data: history = [], isLoading: histLoading } = useListAttendance({});

  const bulk = useBulkAttendance();

  function setStatus(id: number, s: "present" | "absent" | "late") {
    setStudentStatuses((prev) => ({ ...prev, [id]: s }));
  }

  async function handleSubmit() {
    if (!selectedLesson) {
      toast({ title: "Select a lesson first", variant: "destructive" });
      return;
    }
    const records = students.map((s) => ({
      studentId: s.id,
      status: studentStatuses[s.id] ?? "present",
    }));
    bulk.mutate(
      { data: { lessonId: parseInt(selectedLesson), date: attendanceDate, records } },
      {
        onSuccess: () => {
          toast({ title: "Attendance saved" });
          queryClient.invalidateQueries({ queryKey: getListAttendanceQueryKey() });
          setStudentStatuses({});
        },
        onError: () => toast({ title: "Failed to save", variant: "destructive" }),
      }
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Attendance</h1>
        <p className="text-muted-foreground">Track student attendance per lesson.</p>
      </div>

      <Tabs defaultValue="take">
        <TabsList>
          <TabsTrigger value="take">Take Attendance</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>

        <TabsContent value="take" className="space-y-4 mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Session Setup</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-4">
              <div className="flex-1 min-w-[200px]">
                <label className="text-sm font-medium mb-1 block">Lesson</label>
                <Select value={selectedLesson} onValueChange={setSelectedLesson}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select lesson..." />
                  </SelectTrigger>
                  <SelectContent>
                    {lessons.map((l) => (
                      <SelectItem key={l.id} value={String(l.id)}>
                        {l.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex-1 min-w-[180px]">
                <label className="text-sm font-medium mb-1 block">Date</label>
                <input
                  type="date"
                  value={attendanceDate}
                  onChange={(e) => setAttendanceDate(e.target.value)}
                  className="w-full border rounded-md px-3 py-2 text-sm bg-background"
                />
              </div>
            </CardContent>
          </Card>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Present</TableHead>
                  <TableHead>Absent</TableHead>
                  <TableHead>Late</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {students.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-10 text-muted-foreground">
                      No students found
                    </TableCell>
                  </TableRow>
                ) : (
                  students.map((student) => {
                    const status = studentStatuses[student.id] ?? "present";
                    return (
                      <TableRow key={student.id}>
                        <TableCell className="font-medium">{student.name}</TableCell>
                        {(["present", "absent", "late"] as const).map((s) => (
                          <TableCell key={s}>
                            <button
                              onClick={() => setStatus(student.id, s)}
                              className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                                status === s
                                  ? s === "present"
                                    ? "bg-green-500 text-white"
                                    : s === "absent"
                                    ? "bg-red-500 text-white"
                                    : "bg-yellow-400 text-white"
                                  : "bg-muted text-muted-foreground hover:bg-muted/70"
                              }`}
                            >
                              {s === "present" ? <CheckCircle size={16} /> : s === "absent" ? <XCircle size={16} /> : <Clock size={16} />}
                            </button>
                          </TableCell>
                        ))}
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>

          <div className="flex justify-end">
            <Button onClick={handleSubmit} disabled={bulk.isPending} className="gap-2">
              <Send size={16} />
              {bulk.isPending ? "Saving..." : "Submit Attendance"}
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="history" className="mt-4">
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Lesson</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {histLoading ? (
                  <TableRow>
                    <TableCell colSpan={4} className="py-10">
                      <Skeleton className="h-8 w-full" />
                    </TableCell>
                  </TableRow>
                ) : history.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-10 text-muted-foreground">
                      No attendance records yet
                    </TableCell>
                  </TableRow>
                ) : (
                  history.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell className="font-medium">{r.studentName}</TableCell>
                      <TableCell>{r.lessonTitle}</TableCell>
                      <TableCell>{new Date(r.date).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <Badge className={STATUS_COLORS[r.status] ?? ""}>{r.status}</Badge>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
