import { useState } from "react";
import {
  useListAnnouncements,
  useCreateAnnouncement,
  getListAnnouncementsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Pin, Megaphone } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const AUDIENCE_COLORS: Record<string, string> = {
  all: "bg-blue-100 text-blue-800",
  students: "bg-green-100 text-green-800",
  parents: "bg-purple-100 text-purple-800",
};

export default function Announcements() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    title: "",
    content: "",
    audience: "all" as "all" | "students" | "parents",
    isPinned: false,
  });

  const { data: announcements = [], isLoading } = useListAnnouncements({});
  const create = useCreateAnnouncement();

  function handleSubmit() {
    if (!form.title || !form.content) {
      toast({ title: "Title and content are required", variant: "destructive" });
      return;
    }
    create.mutate(
      { data: { title: form.title, content: form.content, audience: form.audience, isPinned: form.isPinned } },
      {
        onSuccess: () => {
          toast({ title: "Announcement published" });
          queryClient.invalidateQueries({ queryKey: getListAnnouncementsQueryKey() });
          setOpen(false);
          setForm({ title: "", content: "", audience: "all", isPinned: false });
        },
        onError: () => toast({ title: "Failed to publish", variant: "destructive" }),
      }
    );
  }

  const pinned = announcements.filter((a) => a.isPinned);
  const regular = announcements.filter((a) => !a.isPinned);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Announcements</h1>
          <p className="text-muted-foreground">Broadcast messages to students and parents.</p>
        </div>
        <Button onClick={() => setOpen(true)} className="gap-2">
          <Plus size={16} /> New Announcement
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-28" />)}
        </div>
      ) : announcements.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-muted-foreground gap-3">
          <Megaphone size={48} className="opacity-20" />
          <p>No announcements yet</p>
          <Button variant="outline" onClick={() => setOpen(true)}>Post the first announcement</Button>
        </div>
      ) : (
        <div className="space-y-6">
          {pinned.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-2">
                <Pin size={14} /> Pinned
              </h2>
              {pinned.map((a) => (
                <Card key={a.id} className="border-primary/30 bg-primary/5">
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between gap-3">
                      <CardTitle className="text-base">{a.title}</CardTitle>
                      <div className="flex gap-2 shrink-0">
                        <Badge className={AUDIENCE_COLORS[a.audience] ?? ""}>{a.audience}</Badge>
                        <Badge className="bg-amber-100 text-amber-800"><Pin size={11} className="mr-1" />Pinned</Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">{a.content}</p>
                    <p className="text-xs text-muted-foreground mt-2">{new Date(a.createdAt).toLocaleDateString()}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {regular.length > 0 && (
            <div className="space-y-3">
              {pinned.length > 0 && <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">All Announcements</h2>}
              {regular.map((a) => (
                <Card key={a.id}>
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between gap-3">
                      <CardTitle className="text-base">{a.title}</CardTitle>
                      <Badge className={AUDIENCE_COLORS[a.audience] ?? ""}>{a.audience}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">{a.content}</p>
                    <p className="text-xs text-muted-foreground mt-2">{new Date(a.createdAt).toLocaleDateString()}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>New Announcement</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1">
              <Label>Title *</Label>
              <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Announcement title" />
            </div>
            <div className="space-y-1">
              <Label>Content *</Label>
              <Textarea value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} placeholder="Write your message here..." rows={5} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>Audience</Label>
                <Select value={form.audience} onValueChange={(v: "all" | "students" | "parents") => setForm({ ...form, audience: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Everyone</SelectItem>
                    <SelectItem value="students">Students only</SelectItem>
                    <SelectItem value="parents">Parents only</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Pin to top</Label>
                <div className="flex items-center gap-2 mt-2">
                  <Switch checked={form.isPinned} onCheckedChange={(v) => setForm({ ...form, isPinned: v })} />
                  <span className="text-sm text-muted-foreground">{form.isPinned ? "Pinned" : "Not pinned"}</span>
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleSubmit} disabled={create.isPending}>{create.isPending ? "Publishing..." : "Publish"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
