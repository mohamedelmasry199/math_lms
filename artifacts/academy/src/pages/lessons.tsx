import { useListLessons, useListGrades } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

export default function Lessons() {
  const { data: lessons = [], isLoading } = useListLessons({});

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Lessons</h1>
        <p className="text-muted-foreground">Manage video lessons and materials.</p>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Grade</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Duration</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={5} className="text-center py-10"><Skeleton className="h-8 w-full"/></TableCell></TableRow>
            ) : lessons.length === 0 ? (
              <TableRow><TableCell colSpan={5} className="text-center py-10 text-muted-foreground">No lessons found</TableCell></TableRow>
            ) : (
              lessons.map(lesson => (
                <TableRow key={lesson.id}>
                  <TableCell className="font-medium">{lesson.title}</TableCell>
                  <TableCell>{lesson.gradeName}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={
                      lesson.videoType === 'youtube' ? 'bg-red-100 text-red-800' :
                      lesson.videoType === 'telegram' ? 'bg-blue-100 text-blue-800' :
                      'bg-green-100 text-green-800'
                    }>{lesson.videoType}</Badge>
                  </TableCell>
                  <TableCell>{lesson.duration ? `${lesson.duration} min` : '-'}</TableCell>
                  <TableCell>
                    <Badge variant={lesson.isPublished ? "default" : "secondary"}>
                      {lesson.isPublished ? "Published" : "Draft"}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}