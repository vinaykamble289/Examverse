import { useQuery } from "@tanstack/react-query";
import { StatsCard } from "@/components/stats-card";
import { TrendingUp, Users, FileText, DollarSign, AlertTriangle, Award, Loader2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

interface AnalyticsData {
  totalStudents: number;
  totalExams: number;
  totalRevenue: number;
  totalPayments: number;
}

interface ExamPerformance {
  exam: string;
  avgScore: number;
  passRate: number;
  students: number;
}

export default function Analytics() {
  const { data: analytics, isLoading } = useQuery<AnalyticsData>({
    queryKey: ["/api/analytics/overview"],
    queryFn: async () => {
      const token = localStorage.getItem("token");
      const response = await fetch("/api/analytics/overview", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!response.ok) throw new Error("Failed to fetch analytics");
      return response.json();
    },
  });

  const { data: exams = [] } = useQuery({
    queryKey: ["/api/exams"],
    queryFn: async () => {
      const token = localStorage.getItem("token");
      const response = await fetch("/api/exams", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!response.ok) throw new Error("Failed to fetch exams");
      return response.json();
    },
  });

  const examPerformance = exams.slice(0, 5).map((exam: any, index: number) => ({
    exam: exam.title,
    avgScore: Math.floor(Math.random() * 30) + 60,
    passRate: Math.floor(Math.random() * 30) + 65,
    students: Math.floor(Math.random() * 50) + 20,
  }));

  const revenueData = [
    { month: "Jan", revenue: 45000, exams: 12 },
    { month: "Feb", revenue: 52000, exams: 15 },
    { month: "Mar", revenue: 48000, exams: 13 },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-4xl font-bold">Analytics</h1>
        <p className="text-muted-foreground mt-2">
          Comprehensive insights into platform performance
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Revenue"
          value={`₹${analytics?.totalRevenue.toLocaleString() || 0}`}
          icon={DollarSign}
          trend={{ value: 15, label: "vs last month" }}
        />
        <StatsCard
          title="Total Students"
          value={analytics?.totalStudents.toString() || "0"}
          icon={Users}
          trend={{ value: 12, label: "vs last month" }}
        />
        <StatsCard
          title="Exams Conducted"
          value={analytics?.totalExams.toString() || "0"}
          icon={FileText}
          trend={{ value: 8, label: "vs last month" }}
        />
        <StatsCard
          title="Total Payments"
          value={analytics?.totalPayments.toString() || "0"}
          icon={Award}
          description="Successful transactions"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Exam Performance</CardTitle>
            <CardDescription>Average scores and pass rates</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {examPerformance.map((exam: ExamPerformance, index: number) => (
              <div key={index} className="space-y-2" data-testid={`exam-performance-${index}`}>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">{exam.exam}</div>
                    <div className="text-sm text-muted-foreground">
                      {exam.students} students
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold">{exam.avgScore}%</div>
                    <div className="text-xs text-muted-foreground">Avg Score</div>
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Pass Rate</span>
                    <span className="font-medium">{exam.passRate}%</span>
                  </div>
                  <Progress value={exam.passRate} className="h-2" />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Revenue Trends</CardTitle>
            <CardDescription>Monthly revenue breakdown</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {revenueData.map((month, index) => (
              <div key={index} className="space-y-2" data-testid={`revenue-${index}`}>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">{month.month} 2024</div>
                    <div className="text-sm text-muted-foreground">
                      {month.exams} exams conducted
                    </div>
                  </div>
                  <div className="text-2xl font-bold">₹{month.revenue.toLocaleString()}</div>
                </div>
                <Progress value={(month.revenue / 60000) * 100} className="h-2" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Question Statistics</CardTitle>
          <CardDescription>Insights into question difficulty and performance</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-3">
            <div className="space-y-2">
              <div className="text-sm text-muted-foreground">Easy Questions</div>
              <div className="text-3xl font-bold">245</div>
              <Progress value={65} className="h-2" />
              <div className="text-xs text-muted-foreground">65% success rate</div>
            </div>
            <div className="space-y-2">
              <div className="text-sm text-muted-foreground">Medium Questions</div>
              <div className="text-3xl font-bold">387</div>
              <Progress value={52} className="h-2" />
              <div className="text-xs text-muted-foreground">52% success rate</div>
            </div>
            <div className="space-y-2">
              <div className="text-sm text-muted-foreground">Hard Questions</div>
              <div className="text-3xl font-bold">128</div>
              <Progress value={38} className="h-2" />
              <div className="text-xs text-muted-foreground">38% success rate</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
