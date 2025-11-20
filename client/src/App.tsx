import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { AuthProvider, useAuth } from "@/lib/auth";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import NotFound from "@/pages/not-found";
import LandingPage from "@/pages/landing";
import Login from "@/pages/login";
import Register from "@/pages/register";
import StudentRegistration from "@/pages/student-registration";
import AdminDashboard from "@/pages/admin-dashboard";
import StudentDashboard from "@/pages/student-dashboard";
import StudentProfile from "@/pages/student-profile";
import ExamResults from "@/pages/exam-results";
import Exams from "@/pages/exams";
import QuestionBank from "@/pages/question-bank";
import AIGenerator from "@/pages/ai-generator";
import Analytics from "@/pages/analytics";
import Proctoring from "@/pages/proctoring";
import Students from "@/pages/students";
import ExamInterface from "@/pages/exam-interface";
import Settings from "@/pages/settings";

function AuthenticatedLayout({ children, userRole = "admin" }: { children: React.ReactNode; userRole?: string }) {
  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar userRole={userRole} />
        <div className="flex flex-col flex-1 overflow-hidden">
          <header className="flex items-center justify-between gap-4 p-4 border-b">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
            <ThemeToggle />
          </header>
          <main className="flex-1 overflow-y-auto">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function Router() {
  const { isAuthenticated, user } = useAuth();
  const userRole = user?.role || "student";

  if (!isAuthenticated) {
    return (
      <Switch>
        <Route path="/" component={LandingPage} />
        <Route path="/login" component={Login} />
        <Route path="/register" component={Register} />
        <Route path="/register/admin" component={Register} />
        <Route path="/register/student" component={StudentRegistration} />
        <Route component={LandingPage} />
      </Switch>
    );
  }

  return (
    <Switch>
      <Route path="/" component={() => <AuthenticatedLayout userRole={userRole}>
        {userRole === "student" ? <StudentDashboard /> : <AdminDashboard />}
      </AuthenticatedLayout>} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/register/admin" component={Register} />
      <Route path="/register/student" component={StudentRegistration} />
      <Route path="/dashboard" component={() => <AuthenticatedLayout userRole={userRole}>
        {userRole === "student" ? <StudentDashboard /> : <AdminDashboard />}
      </AuthenticatedLayout>} />
      <Route path="/student/dashboard" component={() => <AuthenticatedLayout userRole="student"><StudentDashboard /></AuthenticatedLayout>} />
      <Route path="/student/exams" component={() => <AuthenticatedLayout userRole="student"><StudentDashboard /></AuthenticatedLayout>} />
      <Route path="/exams" component={() => <AuthenticatedLayout userRole={userRole}><Exams /></AuthenticatedLayout>} />
      <Route path="/questions" component={() => <AuthenticatedLayout userRole={userRole}><QuestionBank /></AuthenticatedLayout>} />
      <Route path="/ai-generator" component={() => <AuthenticatedLayout userRole={userRole}><AIGenerator /></AuthenticatedLayout>} />
      <Route path="/analytics" component={() => <AuthenticatedLayout userRole={userRole}><Analytics /></AuthenticatedLayout>} />
      <Route path="/proctoring" component={() => <AuthenticatedLayout userRole={userRole}><Proctoring /></AuthenticatedLayout>} />
      <Route path="/students" component={() => <AuthenticatedLayout userRole={userRole}><Students /></AuthenticatedLayout>} />
      <Route path="/profile" component={() => <AuthenticatedLayout userRole={userRole}><StudentProfile /></AuthenticatedLayout>} />
      <Route path="/exam/:id" component={ExamInterface} />
      <Route path="/exam-results/:sessionId" component={ExamResults} />
      <Route path="/settings" component={() => <AuthenticatedLayout userRole={userRole}><Settings /></AuthenticatedLayout>} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light">
        <AuthProvider>
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
