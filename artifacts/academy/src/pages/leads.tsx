import { useState } from "react";
import {
  useListLeads,
  useCreateLead,
  useUpdateLead,
  getListLeadsQueryKey,
} from "@workspace/api-client-react";
import type { Lead } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Phone, ChevronRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Textarea } from "@/components/ui/textarea";

const STAGES = ["new", "contacted", "interested", "trial", "paid", "lost"] as const;
type Stage = typeof STAGES[number];

const STAGE_LABELS: Record<Stage, string> = {
  new: "New",
  contacted: "Contacted",
  interested: "Interested",
  trial: "Trial",
  paid: "Paid",
  lost: "Lost",
};

const STAGE_COLORS: Record<Stage, string> = {
  new: "bg-slate-100 text-slate-800",
  contacted: "bg-blue-100 text-blue-800",
  interested: "bg-yellow-100 text-yellow-800",
  trial: "bg-orange-100 text-orange-800",
  paid: "bg-green-100 text-green-800",
  lost: "bg-red-100 text-red-800",
};

const SOURCE_COLORS: Record<string, string> = {
  whatsapp: "bg-green-50 text-green-700",
  facebook: "bg-blue-50 text-blue-700",
  website: "bg-purple-50 text-purple-700",
  manual: "bg-gray-50 text-gray-700",
};

export default function Leads() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [open, setOpen] = useState(false);
  const [movingLead, setMovingLead] = useState<Lead | null>(null);
  const [newStage, setNewStage] = useState<Stage>("contacted");
  const [form, setForm] = useState({ name: "", phone: "", source: "manual", notes: "" });

  const { data: leads = [], isLoading } = useListLeads({});
  const create = useCreateLead();
  const update = useUpdateLead();

  function byStage(stage: Stage) {
    return leads.filter((l) => l.stage === stage);
  }

  function handleCreate() {
    if (!form.name || !form.phone) {
      toast({ title: "Name and phone are required", variant: "destructive" });
      return;
    }
    create.mutate(
      { data: { name: form.name, phone: form.phone, source: form.source as any, notes: form.notes || undefined } },
      {
        onSuccess: () => {
          toast({ title: "Lead added" });
          queryClient.invalidateQueries({ queryKey: getListLeadsQueryKey() });
          setOpen(false);
          setForm({ name: "", phone: "", source: "manual", notes: "" });
        },
        onError: () => toast({ title: "Failed to add lead", variant: "destructive" }),
      }
    );
  }

  function handleMove() {
    if (!movingLead) return;
    update.mutate(
      { id: movingLead.id, data: { stage: newStage } },
      {
        onSuccess: () => {
          toast({ title: `Moved to ${STAGE_LABELS[newStage]}` });
          queryClient.invalidateQueries({ queryKey: getListLeadsQueryKey() });
          setMovingLead(null);
        },
        onError: () => toast({ title: "Failed to move lead", variant: "destructive" }),
      }
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">CRM Leads</h1>
          <p className="text-muted-foreground">Manage prospective students through the sales pipeline.</p>
        </div>
        <Button onClick={() => setOpen(true)} className="gap-2">
          <Plus size={16} /> Add Lead
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {STAGES.map((s) => <Skeleton key={s} className="h-48" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {STAGES.map((stage) => {
            const stageLeads = byStage(stage);
            return (
              <div key={stage} className="bg-muted/40 rounded-lg p-3 space-y-2 min-h-[200px]">
                <div className="flex items-center justify-between mb-3">
                  <Badge className={STAGE_COLORS[stage]}>{STAGE_LABELS[stage]}</Badge>
                  <span className="text-xs text-muted-foreground font-medium">{stageLeads.length}</span>
                </div>
                {stageLeads.map((lead) => (
                  <div key={lead.id} className="bg-card border rounded-md p-3 space-y-2 shadow-sm">
                    <div className="font-medium text-sm">{lead.name}</div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Phone size={11} />
                      {lead.phone}
                    </div>
                    {lead.source && (
                      <Badge className={`text-xs ${SOURCE_COLORS[lead.source] ?? ""}`}>{lead.source}</Badge>
                    )}
                    <button
                      onClick={() => { setMovingLead(lead); setNewStage(stage === "paid" ? "paid" : STAGES[STAGES.indexOf(stage) + 1] ?? "paid"); }}
                      className="w-full text-xs flex items-center justify-center gap-1 text-primary hover:underline mt-1"
                    >
                      Move <ChevronRight size={12} />
                    </button>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Add New Lead</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1">
              <Label>Name *</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Full name" />
            </div>
            <div className="space-y-1">
              <Label>Phone *</Label>
              <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="01XXXXXXXXX" />
            </div>
            <div className="space-y-1">
              <Label>Source</Label>
              <Select value={form.source} onValueChange={(v) => setForm({ ...form, source: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="whatsapp">WhatsApp</SelectItem>
                  <SelectItem value="facebook">Facebook</SelectItem>
                  <SelectItem value="website">Website</SelectItem>
                  <SelectItem value="manual">Manual</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Notes</Label>
              <Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Any notes about this lead..." rows={3} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate} disabled={create.isPending}>{create.isPending ? "Adding..." : "Add Lead"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!movingLead} onOpenChange={() => setMovingLead(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Move Lead: {movingLead?.name}</DialogTitle></DialogHeader>
          <div className="py-4 space-y-2">
            <Label>Move to stage</Label>
            <Select value={newStage} onValueChange={(v: Stage) => setNewStage(v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {STAGES.map((s) => (
                  <SelectItem key={s} value={s}>{STAGE_LABELS[s]}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setMovingLead(null)}>Cancel</Button>
            <Button onClick={handleMove} disabled={update.isPending}>{update.isPending ? "Moving..." : "Move"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
