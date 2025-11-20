import { useQuery } from "@tanstack/react-query";
import { StatsCard } from "@/components/stats-card";
import { Users, FileText, DollarSign, AlertTriangle, Loader2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useLocation } from "wouter";

export default function AdminDashboard() {
  const [, setLocation] = useLocation();

  // Fetch analytics overview
  const { data: analytics, isLoading: analyticsLoading } = useQuery({
    queryKey: ["/api/analytics/overview"],
  });

  // Fetch recent exams
  const { data: exams, isLoading: examsLoading } = useQuery({
    queryKey: ["/api/exams"],
  });

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: any; label: string }> = {
      live: { variant: "default", label: "Live" },
      scheduled: { variant: "secondary", label: "Scheduled" },
      completed: { variant: "outline", label: "Completed" },
      draft: { variant: "outline", label: "Draft" },
    };
    const config = variants[status] || variants.draft;
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  if (analyticsLoading || examsLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  const recentExams = (exams || []).slice(0, 5);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-4xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground mt-2">
          Welcome back! Here's what's happening with your platform.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Students"
          value={analytics?.totalStudents?.toString() || "0"}
          icon={Users}
          description="Registered users"
          data-testid="stats-total-students"
        />
        <StatsCard
          title="Total Exams"
          value={analytics?.totalExams?.toString() || "0"}
          icon={FileText}
          description="All examinations"
          data-testid="stats-active-exams"
        />
        <StatsCard
          title="Revenue"
          value={`₹${analytics?.totalRevenue?.toLocaleString() || "0"}`}
          icon={DollarSign}
          description={`${analytics?.totalPayments || 0} payments`}
          data-testid="stats-revenue"
        />
        <StatsCard
          title="Violations"
          value="0"
          icon={AlertTriangle}
          description="This week"
          data-testid="stats-violations"
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Exams</CardTitle>
            <CardDescription>Latest examination activities</CardDescription>
          </CardHeader>
          <CardContent>
            {recentExams.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No exams created yet
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Exam</TableHead>
                    <TableHead>Marks</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentExams.map((exam: any) => (
                    <TableRow
                      key={exam.id}
                      data-testid={`exam-row-${exam.id}`}
                      className="cursor-pointer hover:bg-muted/50"
                      onClick={() => setLocation(`/exams/${exam.id}`)}
                    >
                      <TableCell className="font-medium">{exam.title}</TableCell>
                      <TableCell>{exam.totalMarks}</TableCell>
                      <TableCell>{getStatusBadge(exam.status)}</TableCell>
                      <TableCell>
                        {exam.scheduledAt
                          ? new Date(exam.scheduledAt).toLocaleDateString()
                          : "Not scheduled"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Commonly used features</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <button
              className="w-full text-left p-4 rounded-md border hover:bg-muted/50 transition-colors"
              data-testid="button-create-exam"
              onClick={() => setLocation("/exams")}
            >
              <div className="font-medium">Create New Exam</div>
              <div className="text-sm text-muted-foreground">Set up a new examination</div>
            </button>
            <button
              className="w-full text-left p-4 rounded-md border hover:bg-muted/50 transition-colors"
              data-testid="button-generate-questions"
              onClick={() => setLocation("/ai-generator")}
            >
              <div className="font-medium">Generate Questions (AI)</div>
              <div className="text-sm text-muted-foreground">Use AI to create MCQs</div>
            </button>
            <button
              className="w-full text-left p-4 rounded-md border hover:bg-muted/50 transition-colors"
              data-testid="button-view-analytics"
              onClick={() => setLocation("/analytics")}
            >
              <div className="font-medium">View Analytics</div>
              <div className="text-sm text-muted-foreground">Check performance metrics</div>
            </button>
            <button
              className="w-full text-left p-4 rounded-md border hover:bg-muted/50 transition-colors"
              data-testid="button-view-proctoring"
              onClick={() => setLocation("/proctoring")}
            >
              <div className="font-medium">Proctoring Dashboard</div>
              <div className="text-sm text-muted-foreground">Monitor active exams</div>
            </button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
