import { useListGrades } from "@workspace/api-client-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function Grades() {
  const { data: grades = [], isLoading } = useListGrades();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Grades</h1>
        <p className="text-muted-foreground">Manage educational levels and courses.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {isLoading ? (
          [1,2,3].map(i => <Skeleton key={i} className="h-32" />)
        ) : grades.length === 0 ? (
          <div className="col-span-3 text-center py-10 text-muted-foreground">No grades configured</div>
        ) : (
          grades.map(grade => (
            <Card key={grade.id}>
              <CardHeader>
                <CardTitle>{grade.name}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{grade.description || "No description"}</p>
                <div className="mt-4 text-sm font-medium">
                  {grade.studentCount || 0} Enrolled Students
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}