import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { AuthProvider, useAuth } from "@/lib/auth";
import { AppLayout } from "@/components/layout";

import Landing from "@/pages/landing";
import Login from "@/pages/login";
import Dashboard from "@/pages/dashboard";
import Students from "@/pages/students";
import StudentDetail from "@/pages/student-detail";
import Grades from "@/pages/grades";
import Lessons from "@/pages/lessons";
import Plans from "@/pages/plans";
import Subscriptions from "@/pages/subscriptions";
import Payments from "@/pages/payments";
import Attendance from "@/pages/attendance";
import Exams from "@/pages/exams";
import ExamResults from "@/pages/exam-results";
import Homework from "@/pages/homework";
import Leads from "@/pages/leads";
import Announcements from "@/pages/announcements";
import Features from "@/pages/settings/features";
import Users from "@/pages/settings/users";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
    },
  },
});

function ProtectedRoute({ component: Component, ...rest }: { component: React.ComponentType<any> }) {
  const { user } = useAuth();
  if (!user) return <Redirect to="/login" />;
  return (
    <AppLayout>
      <Component {...rest} />
    </AppLayout>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/login" component={Login} />
      <Route path="/dashboard">
        <ProtectedRoute component={Dashboard} />
      </Route>
      <Route path="/students/:id">
        <ProtectedRoute component={StudentDetail} />
      </Route>
      <Route path="/students">
        <ProtectedRoute component={Students} />
      </Route>
      <Route path="/grades">
        <ProtectedRoute component={Grades} />
      </Route>
      <Route path="/lessons">
        <ProtectedRoute component={Lessons} />
      </Route>
      <Route path="/plans">
        <ProtectedRoute component={Plans} />
      </Route>
      <Route path="/subscriptions">
        <ProtectedRoute component={Subscriptions} />
      </Route>
      <Route path="/payments">
        <ProtectedRoute component={Payments} />
      </Route>
      <Route path="/attendance">
        <ProtectedRoute component={Attendance} />
      </Route>
      <Route path="/exams">
        <ProtectedRoute component={Exams} />
      </Route>
      <Route path="/exam-results">
        <ProtectedRoute component={ExamResults} />
      </Route>
      <Route path="/homework">
        <ProtectedRoute component={Homework} />
      </Route>
      <Route path="/leads">
        <ProtectedRoute component={Leads} />
      </Route>
      <Route path="/announcements">
        <ProtectedRoute component={Announcements} />
      </Route>
      <Route path="/settings/features">
        <ProtectedRoute component={Features} />
      </Route>
      <Route path="/settings/users">
        <ProtectedRoute component={Users} />
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
        </AuthProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
