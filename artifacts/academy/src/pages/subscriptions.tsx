import { useListSubscriptions } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

export default function Subscriptions() {
  const { data: subscriptions = [], isLoading } = useListSubscriptions({});

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Subscriptions</h1>
        <p className="text-muted-foreground">Manage student enrollments.</p>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Student</TableHead>
              <TableHead>Plan</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Start Date</TableHead>
              <TableHead>End Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={5} className="text-center py-10"><Skeleton className="h-8 w-full"/></TableCell></TableRow>
            ) : subscriptions.length === 0 ? (
              <TableRow><TableCell colSpan={5} className="text-center py-10 text-muted-foreground">No subscriptions found</TableCell></TableRow>
            ) : (
              subscriptions.map(sub => (
                <TableRow key={sub.id}>
                  <TableCell className="font-medium">{sub.studentName}</TableCell>
                  <TableCell>{sub.planName}</TableCell>
                  <TableCell>
                    <Badge variant={
                      sub.status === "active" ? "default" : 
                      sub.status === "pending" ? "secondary" : "destructive"
                    }>
                      {sub.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{new Date(sub.startDate).toLocaleDateString()}</TableCell>
                  <TableCell>{new Date(sub.endDate).toLocaleDateString()}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}