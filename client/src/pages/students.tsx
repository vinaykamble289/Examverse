import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Users, Mail, Calendar, Award, Loader2, Eye, TrendingUp, CheckCircle, XCircle } from "lucide-react";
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
import { useState } from "react";

interface Student {
  id: number;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

interface Session {
  id: number;
  examId: number;
  score?: number;
  totalMarks?: number;
  passed?: boolean;
  submittedAt?: string;
  startedAt?: string;
  exam: {
    title: string;
  };
}

interface StudentWithStats extends Student {
  examsTaken: number;
  averageScore: number;
  passRate: number;
}

export default function Students() {
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

  const { data: allUsers = [], isLoading: usersLoading } = useQuery<Student[]>({
    queryKey: ["/api/users"],
    queryFn: async () => {
      const token = localStorage.getItem("token");
      const response = await fetch("/api/users", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!response.ok) throw new Error("Failed to fetch users");
      return response.json();
    },
  });

  const { data: allSessions = [] } = useQuery<Session[]>({
    queryKey: ["/api/admin/all-sessions"],
    queryFn: async () => {
      const token = localStorage.getItem("token");
      const response = await fetch("/api/admin/all-sessions", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!response.ok) throw new Error("Failed to fetch sessions");
      return response.json();
    },
  });

  const { data: studentSessions = [] } = useQuery<Session[]>({
    queryKey: ["/api/admin/student-sessions", selectedStudent?.id],
    enabled: !!selectedStudent,
    queryFn: async () => {
      const token = localStorage.getItem("token");
      const response = await fetch(`/api/admin/student-sessions/${selectedStudent?.id}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!response.ok) throw new Error("Failed to fetch student sessions");
      return response.json();
    },
  });

  const students = allUsers.filter(user => user.role === "student");

  // Calculate student statistics
  const studentsWithStats: StudentWithStats[] = students.map(student => {
    const sessions = allSessions.filter(s => s.examId === student.id && s.submittedAt);
    const examsTaken = sessions.length;
    const totalScore = sessions.reduce((sum, s) => sum + (s.score || 0), 0);
    const totalMarks = sessions.reduce((sum, s) => sum + (s.totalMarks || 0), 0);
    const averageScore = totalMarks > 0 ? Math.round((totalScore / totalMarks) * 100) : 0;
    const passedExams = sessions.filter(s => s.passed).length;
    const passRate = examsTaken > 0 ? Math.round((passedExams / examsTaken) * 100) : 0;

    return {
      ...student,
      examsTaken,
      averageScore,
      passRate,
    };
  });

  if (usersLoading) {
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
          <Users className="h-9 w-9 text-primary" />
          Students Management
        </h1>
        <p className="text-muted-foreground mt-2">
          View and manage all registered students
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Students"
          value={students.length.toString()}
          icon={Users}
          description="Registered students"
        />
        <StatsCard
          title="Active Students"
          value={students.length.toString()}
          icon={Award}
          description="Currently active"
        />
        <StatsCard
          title="New This Month"
          value={students.filter(s => {
            const created = new Date(s.createdAt);
            const now = new Date();
            return created.getMonth() === now.getMonth() && created.getFullYear() === now.getFullYear();
          }).length.toString()}
          icon={Calendar}
          description="Joined this month"
        />
        <StatsCard
          title="Total Users"
          value={allUsers.length.toString()}
          icon={Users}
          description="All platform users"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Students</CardTitle>
          <CardDescription>Complete list of registered students</CardDescription>
        </CardHeader>
        <CardContent>
          {students.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No students registered yet</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Exams Taken</TableHead>
                  <TableHead>Avg Score</TableHead>
                  <TableHead>Pass Rate</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {studentsWithStats.map((student) => (
                  <TableRow key={student.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarImage src="" />
                          <AvatarFallback>
                            {student.name.split(" ").map((n) => n[0]).join("")}
                          </AvatarFallback>
                        </Avatar>
                        <div className="font-medium">{student.name}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-muted-foreground" />
                        {student.email}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{student.examsTaken}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <TrendingUp className="h-4 w-4 text-muted-foreground" />
                        {student.averageScore}%
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={student.passRate >= 70 ? "default" : "destructive"}>
                        {student.passRate}%
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDistanceToNow(new Date(student.createdAt), { addSuffix: true })}
                    </TableCell>
                    <TableCell>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => setSelectedStudent(student)}
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            View Details
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-3xl">
                          <DialogHeader>
                            <DialogTitle>{student.name} - Performance Details</DialogTitle>
                            <DialogDescription>
                              Complete exam history and performance metrics
                            </DialogDescription>
                          </DialogHeader>
                          <div className="space-y-4">
                            <div className="grid grid-cols-3 gap-4">
                              <Card>
                                <CardContent className="pt-6">
                                  <div className="text-2xl font-bold">{student.examsTaken}</div>
                                  <div className="text-sm text-muted-foreground">Exams Taken</div>
                                </CardContent>
                              </Card>
                              <Card>
                                <CardContent className="pt-6">
                                  <div className="text-2xl font-bold">{student.averageScore}%</div>
                                  <div className="text-sm text-muted-foreground">Average Score</div>
                                </CardContent>
                              </Card>
                              <Card>
                                <CardContent className="pt-6">
                                  <div className="text-2xl font-bold">{student.passRate}%</div>
                                  <div className="text-sm text-muted-foreground">Pass Rate</div>
                                </CardContent>
                              </Card>
                            </div>

                            <Card>
                              <CardHeader>
                                <CardTitle>Exam History</CardTitle>
                              </CardHeader>
                              <CardContent>
                                {studentSessions.length === 0 ? (
                                  <p className="text-center text-muted-foreground py-4">
                                    No exams taken yet
                                  </p>
                                ) : (
                                  <Table>
                                    <TableHeader>
                                      <TableRow>
                                        <TableHead>Exam</TableHead>
                                        <TableHead>Score</TableHead>
                                        <TableHead>Result</TableHead>
                                        <TableHead>Date</TableHead>
                                      </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                      {studentSessions.map((session) => (
                                        <TableRow key={session.id}>
                                          <TableCell>{session.exam.title}</TableCell>
                                          <TableCell>
                                            {session.score}/{session.totalMarks}
                                          </TableCell>
                                          <TableCell>
                                            {session.passed ? (
                                              <Badge variant="default">
                                                <CheckCircle className="h-3 w-3 mr-1" />
                                                Passed
                                              </Badge>
                                            ) : (
                                              <Badge variant="destructive">
                                                <XCircle className="h-3 w-3 mr-1" />
                                                Failed
                                              </Badge>
                                            )}
                                          </TableCell>
                                          <TableCell className="text-muted-foreground">
                                            {session.submittedAt && formatDistanceToNow(new Date(session.submittedAt), { addSuffix: true })}
                                          </TableCell>
                                        </TableRow>
                                      ))}
                                    </TableBody>
                                  </Table>
                                )}
                              </CardContent>
                            </Card>
                          </div>
                        </DialogContent>
                      </Dialog>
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
