import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { AlertTriangle, Eye, Flag, Users, Shield, Loader2 } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { StatsCard } from "@/components/stats-card";
import { formatDistanceToNow } from "date-fns";

interface ActiveSession {
  id: number;
  student: {
    name: string;
    email: string;
  };
  exam: {
    title: string;
  };
  violationScore: number;
  startedAt: string;
}

interface Violation {
  id: number;
  violationType: string;
  severity: number;
  description?: string;
  timestamp: string;
}

export default function Proctoring() {
  const { data: activeSessions = [], isLoading: sessionsLoading } = useQuery<ActiveSession[]>({
    queryKey: ["/api/proctoring/sessions"],
    queryFn: async () => {
      const token = localStorage.getItem("token");
      const response = await fetch("/api/proctoring/sessions", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!response.ok) throw new Error("Failed to fetch sessions");
      return response.json();
    },
    refetchInterval: 5000, // Refresh every 5 seconds
  });

  const totalViolations = activeSessions.reduce((sum, session) => sum + (session.violationScore || 0), 0);
  const flaggedStudents = activeSessions.filter(s => (s.violationScore || 0) >= 5).length;

  const getSeverityBadge = (severity: number) => {
    const level = severity >= 3 ? "high" : severity >= 2 ? "medium" : "low";
    const variants: Record<string, any> = {
      high: "destructive",
      medium: "secondary",
      low: "outline",
    };
    return (
      <Badge variant={variants[level] || "outline"}>
        {level.toUpperCase()}
      </Badge>
    );
  };

  if (sessionsLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-4xl font-bold flex items-center gap-3">
          <Shield className="h-9 w-9 text-primary" />
          Proctoring Dashboard
        </h1>
        <p className="text-muted-foreground mt-2">
          Real-time monitoring and violation tracking
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Active Sessions"
          value={activeSessions.length.toString()}
          icon={Eye}
          description="Currently being monitored"
        />
        <StatsCard
          title="Total Students"
          value={activeSessions.length.toString()}
          icon={Users}
          description="In active exams"
        />
        <StatsCard
          title="Total Violations"
          value={totalViolations.toString()}
          icon={AlertTriangle}
          description="Across all sessions"
        />
        <StatsCard
          title="Flagged Students"
          value={flaggedStudents.toString()}
          icon={Flag}
          description="Require attention"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Active Students</CardTitle>
            <CardDescription>Students currently taking exams</CardDescription>
          </CardHeader>
          <CardContent>
            {activeSessions.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <Eye className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No active exam sessions</p>
                <p className="text-sm">Sessions will appear here when students start exams</p>
              </div>
            ) : (
              <div className="space-y-4">
                {activeSessions.map((session) => {
                  const violations = session.violationScore || 0;
                  const isFlagged = violations >= 5;
                  return (
                    <div
                      key={session.id}
                      className={`flex items-center gap-4 p-4 rounded-md border ${
                        isFlagged ? "border-destructive bg-destructive/5" : ""
                      }`}
                      data-testid={`student-${session.id}`}
                    >
                      <Avatar>
                        <AvatarImage src="" />
                        <AvatarFallback>
                          {session.student.name.split(" ").map((n) => n[0]).join("")}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <div className="font-medium truncate">{session.student.name}</div>
                          {violations > 0 && (
                            <Badge variant="destructive" className="shrink-0">
                              {violations} violations
                            </Badge>
                          )}
                        </div>
                        <div className="text-sm text-muted-foreground truncate">{session.exam.title}</div>
                        <div className="text-xs text-muted-foreground mt-1">
                          Started {formatDistanceToNow(new Date(session.startedAt), { addSuffix: true })}
                        </div>
                      </div>
                      <div className="shrink-0">
                        <Badge variant={isFlagged ? "destructive" : "default"}>
                          {isFlagged ? "flagged" : "active"}
                        </Badge>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Session Summary</CardTitle>
            <CardDescription>Overview of active monitoring</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {activeSessions.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground text-sm">
                  No active sessions to display
                </div>
              ) : (
                activeSessions.slice(0, 5).map((session) => (
                  <div
                    key={session.id}
                    className="space-y-2 pb-4 border-b last:border-0 last:pb-0"
                    data-testid={`violation-${session.id}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="font-medium text-sm">{session.student.name}</div>
                      {getSeverityBadge(session.violationScore || 0)}
                    </div>
                    <div className="text-sm text-muted-foreground">{session.exam.title}</div>
                    <div className="text-xs text-muted-foreground">
                      {session.violationScore || 0} violation{(session.violationScore || 0) !== 1 ? 's' : ''}
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Active Sessions Overview</CardTitle>
          <CardDescription>All currently monitored exam sessions</CardDescription>
        </CardHeader>
        <CardContent>
          {activeSessions.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Shield className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No active sessions to monitor</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Exam</TableHead>
                  <TableHead>Violations</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Started</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {activeSessions.map((session) => (
                  <TableRow key={session.id}>
                    <TableCell className="font-medium">{session.student.name}</TableCell>
                    <TableCell>{session.exam.title}</TableCell>
                    <TableCell>
                      <Badge variant={(session.violationScore || 0) >= 5 ? "destructive" : "outline"}>
                        {session.violationScore || 0}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {getSeverityBadge(session.violationScore || 0)}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDistanceToNow(new Date(session.startedAt), { addSuffix: true })}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
