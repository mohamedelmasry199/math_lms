import { useGetStudent, useGetStudentSummary, useListAttendance, useListExamResults, useListPayments, useListSubscriptions } from "@workspace/api-client-react";
import { useParams } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default function StudentDetail() {
  const { id } = useParams();
  const studentId = Number(id);

  const { data: student, isLoading: loadingStudent } = useGetStudent(studentId);
  const { data: summary, isLoading: loadingSummary } = useGetStudentSummary(studentId);

  const { data: attendance = [] } = useListAttendance({ studentId });
  const { data: examResults = [] } = useListExamResults({ studentId });
  const { data: payments = [] } = useListPayments({ studentId });
  const { data: subscriptions = [] } = useListSubscriptions({ studentId });

  if (loadingStudent || loadingSummary) {
    return <div className="space-y-4"><Skeleton className="h-32 w-full" /></div>;
  }

  if (!student) return <div>Student not found</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{student.name}</h1>
          <p className="text-muted-foreground">{student.email} • {student.gradeName}</p>
        </div>
        <Badge variant={student.status === "active" ? "default" : "secondary"} className="text-lg">
          {student.status}
        </Badge>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Attendance Rate</CardTitle></CardHeader>
          <CardContent><div className="text-2xl font-bold">{summary?.attendanceRate ?? 0}%</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Exam Average</CardTitle></CardHeader>
          <CardContent><div className="text-2xl font-bold">{summary?.examAverage ?? 0}%</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Active Subscription</CardTitle></CardHeader>
          <CardContent><div className="text-2xl font-bold">{summary?.activeSubscription ? "Yes" : "No"}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Total Paid</CardTitle></CardHeader>
          <CardContent><div className="text-2xl font-bold">${summary?.totalPaid ?? 0}</div></CardContent>
        </Card>
      </div>

      <Tabs defaultValue="attendance" className="w-full">
        <TabsList>
          <TabsTrigger value="attendance">Attendance</TabsTrigger>
          <TabsTrigger value="exams">Exam Results</TabsTrigger>
          <TabsTrigger value="payments">Payments</TabsTrigger>
          <TabsTrigger value="subscriptions">Subscriptions</TabsTrigger>
        </TabsList>
        <TabsContent value="attendance">
          <Card>
            <CardHeader><CardTitle>Attendance History</CardTitle></CardHeader>
            <CardContent>
              <Table>
                <TableHeader><TableRow><TableHead>Date</TableHead><TableHead>Lesson</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
                <TableBody>
                  {attendance.map(a => (
                    <TableRow key={a.id}>
                      <TableCell>{new Date(a.date).toLocaleDateString()}</TableCell>
                      <TableCell>{a.lessonTitle}</TableCell>
                      <TableCell><Badge>{a.status}</Badge></TableCell>
                    </TableRow>
                  ))}
                  {attendance.length === 0 && <TableRow><TableCell colSpan={3} className="text-center">No records</TableCell></TableRow>}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="exams">
          <Card>
            <CardHeader><CardTitle>Exam Results</CardTitle></CardHeader>
            <CardContent>
              <Table>
                <TableHeader><TableRow><TableHead>Exam</TableHead><TableHead>Score</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
                <TableBody>
                  {examResults.map(r => (
                    <TableRow key={r.id}>
                      <TableCell>{r.examTitle}</TableCell>
                      <TableCell>{r.score}/{r.totalMarks}</TableCell>
                      <TableCell><Badge variant={r.passed ? "default" : "destructive"}>{r.passed ? "Passed" : "Failed"}</Badge></TableCell>
                    </TableRow>
                  ))}
                  {examResults.length === 0 && <TableRow><TableCell colSpan={3} className="text-center">No records</TableCell></TableRow>}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="payments">
          <Card>
            <CardHeader><CardTitle>Payment History</CardTitle></CardHeader>
            <CardContent>
              <Table>
                <TableHeader><TableRow><TableHead>Date</TableHead><TableHead>Amount</TableHead><TableHead>Method</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
                <TableBody>
                  {payments.map(p => (
                    <TableRow key={p.id}>
                      <TableCell>{new Date(p.createdAt).toLocaleDateString()}</TableCell>
                      <TableCell>${p.amount}</TableCell>
                      <TableCell>{p.method}</TableCell>
                      <TableCell><Badge>{p.status}</Badge></TableCell>
                    </TableRow>
                  ))}
                  {payments.length === 0 && <TableRow><TableCell colSpan={4} className="text-center">No records</TableCell></TableRow>}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="subscriptions">
          <Card>
            <CardHeader><CardTitle>Subscriptions</CardTitle></CardHeader>
            <CardContent>
              <Table>
                <TableHeader><TableRow><TableHead>Plan</TableHead><TableHead>Start Date</TableHead><TableHead>End Date</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
                <TableBody>
                  {subscriptions.map(s => (
                    <TableRow key={s.id}>
                      <TableCell>{s.planName}</TableCell>
                      <TableCell>{new Date(s.startDate).toLocaleDateString()}</TableCell>
                      <TableCell>{new Date(s.endDate).toLocaleDateString()}</TableCell>
                      <TableCell><Badge>{s.status}</Badge></TableCell>
                    </TableRow>
                  ))}
                  {subscriptions.length === 0 && <TableRow><TableCell colSpan={4} className="text-center">No records</TableCell></TableRow>}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}