import {
  useListFeatureFlags,
  useUpdateFeatureFlag,
  getListFeatureFlagsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

export default function Features() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: flags = [], isLoading } = useListFeatureFlags();

  function FeatureToggle({ flag }: { flag: { key: string; label: string; description?: string | null; enabled: boolean } }) {
    const update = useUpdateFeatureFlag();

    function handleToggle(checked: boolean) {
      update.mutate(
        { key: flag.key, data: { enabled: checked } },
        {
          onSuccess: () => {
            toast({ title: `${flag.label} ${checked ? "enabled" : "disabled"}` });
            queryClient.invalidateQueries({ queryKey: getListFeatureFlagsQueryKey() });
          },
          onError: () => toast({ title: "Failed to update", variant: "destructive" }),
        }
      );
    }

    return (
      <Card className={`transition-opacity ${flag.enabled ? "" : "opacity-70"}`}>
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between gap-3">
            <div>
              <CardTitle className="text-base">{flag.label}</CardTitle>
              {flag.description && <CardDescription className="text-sm mt-1">{flag.description}</CardDescription>}
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <Badge className={flag.enabled ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-600"}>
                {flag.enabled ? "On" : "Off"}
              </Badge>
              <Switch checked={flag.enabled} onCheckedChange={handleToggle} disabled={update.isPending} />
            </div>
          </div>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Feature Flags</h1>
        <p className="text-muted-foreground">Toggle platform features on or off in real time.</p>
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2, 3, 4, 5, 6].map((i) => <Skeleton key={i} className="h-20" />)}
        </div>
      ) : flags.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">No feature flags configured</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {flags.map((flag) => (
            <FeatureToggle key={flag.key} flag={flag} />
          ))}
        </div>
      )}
    </div>
  );
}
