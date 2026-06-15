import { useListPlans } from "@workspace/api-client-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

export default function Plans() {
  const { data: plans = [], isLoading } = useListPlans();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Subscription Plans</h1>
        <p className="text-muted-foreground">Manage pricing and subscription tiers.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {isLoading ? (
          [1,2,3].map(i => <Skeleton key={i} className="h-48" />)
        ) : plans.length === 0 ? (
          <div className="col-span-3 text-center py-10 text-muted-foreground">No plans configured</div>
        ) : (
          plans.map(plan => (
            <Card key={plan.id} className={plan.isActive ? "" : "opacity-60"}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <CardTitle>{plan.name}</CardTitle>
                  <Badge variant={plan.isActive ? "default" : "secondary"}>
                    {plan.isActive ? "Active" : "Inactive"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold mb-4">${plan.price}</div>
                <p className="text-sm text-muted-foreground mb-4">{plan.description}</p>
                <div className="text-sm font-medium mb-2">Duration: {plan.durationDays} days</div>
                <div className="text-sm font-medium">Subscribers: {plan.subscriberCount || 0}</div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}