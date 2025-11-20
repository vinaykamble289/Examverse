import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { 
  User, 
  Mail, 
  Phone, 
  Calendar, 
  MapPin, 
  GraduationCap, 
  Award, 
  Download,
  Loader2,
  CheckCircle,
  XCircle,
  TrendingUp
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";

interface UserProfile {
  id: number;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

interface Profile {
  phone?: string;
  dateOfBirth?: string;
  gender?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  institution?: string;
  studentId?: string;
  department?: string;
  semester?: string;
}

interface ExamSession {
  id: number;
  examId: number;
  score?: number;
  totalMarks?: number;
  passed?: boolean;
  submittedAt?: string;
  exam: {
    title: string;
  };
}

export default function StudentProfile() {
  const { toast } = useToast();

  // Fetch user data
  const { data: userData, isLoading: userLoading } = useQuery<{ user: UserProfile }>({
    queryKey: ["/api/auth/me"],
    queryFn: async () => {
      const token = localStorage.getItem("token");
      const response = await fetch("/api/auth/me", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!response.ok) throw new Error("Failed to fetch user");
      return response.json();
    },
  });

  // Fetch profile data
  const { data: profileData } = useQuery<Profile>({
    queryKey: ["/api/profile"],
    queryFn: async () => {
      const token = localStorage.getItem("token");
      const response = await fetch("/api/profile", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!response.ok) return {};
      return response.json();
    },
  });

  // Fetch exam sessions
  const { data: sessions = [] } = useQuery<ExamSession[]>({
    queryKey: ["/api/student/sessions"],
    queryFn: async () => {
      const token = localStorage.getItem("token");
      const response = await fetch("/api/student/sessions", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!response.ok) throw new Error("Failed to fetch sessions");
      return response.json();
    },
  });

  const handleDownloadCertificate = async (sessionId: number) => {
    try {
      console.log("Downloading certificate for session:", sessionId);
      const token = localStorage.getItem("token");
      
      const response = await fetch(`/api/certificates/generate/${sessionId}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      console.log("Response status:", response.status);
      console.log("Response content-type:", response.headers.get("content-type"));

      // Check if response is JSON
      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        const text = await response.text();
        console.error("Non-JSON response:", text.substring(0, 200));
        throw new Error("Server returned invalid response. Please try again.");
      }

      const data = await response.json();
      console.log("Certificate data:", data);

      if (!response.ok) {
        throw new Error(data.message || "Failed to generate certificate");
      }
      
      // Open certificate in new tab
      const certificateUrl = data.certificateUrl;
      console.log("Opening certificate URL:", certificateUrl);
      window.open(certificateUrl, "_blank");
      
      toast({
        title: "Certificate Generated",
        description: "Your certificate is ready to view",
      });
    } catch (error) {
      console.error("Certificate download error:", error);
      toast({
        title: "Failed to generate certificate",
        description: error instanceof Error ? error.message : "Please try again",
        variant: "destructive",
      });
    }
  };

  if (userLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const user = userData?.user;
  const profile = profileData || {};
  const completedSessions = sessions.filter(s => s.submittedAt);
  const passedSessions = completedSessions.filter(s => s.passed);
  
  const totalScore = completedSessions.reduce((sum, s) => sum + (s.score || 0), 0);
  const totalMarks = completedSessions.reduce((sum, s) => sum + (s.totalMarks || 0), 0);
  const averagePercentage = totalMarks > 0 ? Math.round((totalScore / totalMarks) * 100) : 0;

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-4xl font-bold">My Profile</h1>
        <p className="text-muted-foreground mt-2">
          View your profile information and achievements
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Profile Card */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Profile Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex flex-col items-center text-center">
              <Avatar className="h-24 w-24 mb-4">
                <AvatarImage src="" />
                <AvatarFallback className="text-2xl">
                  {user?.name.split(" ").map(n => n[0]).join("")}
                </AvatarFallback>
              </Avatar>
              <h3 className="text-xl font-bold">{user?.name}</h3>
              <Badge variant="outline" className="mt-2">{user?.role}</Badge>
            </div>

            <Separator />

            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <div className="flex-1 min-w-0">
                  <div className="text-sm text-muted-foreground">Email</div>
                  <div className="text-sm font-medium truncate">{user?.email}</div>
                </div>
              </div>

              {profile.phone && (
                <div className="flex items-center gap-3">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <div className="flex-1">
                    <div className="text-sm text-muted-foreground">Phone</div>
                    <div className="text-sm font-medium">{profile.phone}</div>
                  </div>
                </div>
              )}

              {profile.dateOfBirth && (
                <div className="flex items-center gap-3">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <div className="flex-1">
                    <div className="text-sm text-muted-foreground">Date of Birth</div>
                    <div className="text-sm font-medium">{profile.dateOfBirth}</div>
                  </div>
                </div>
              )}

              {profile.city && (
                <div className="flex items-center gap-3">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <div className="flex-1">
                    <div className="text-sm text-muted-foreground">Location</div>
                    <div className="text-sm font-medium">
                      {profile.city}, {profile.state || profile.country}
                    </div>
                  </div>
                </div>
              )}

              {profile.institution && (
                <div className="flex items-center gap-3">
                  <GraduationCap className="h-4 w-4 text-muted-foreground" />
                  <div className="flex-1">
                    <div className="text-sm text-muted-foreground">Institution</div>
                    <div className="text-sm font-medium">{profile.institution}</div>
                  </div>
                </div>
              )}

              {profile.studentId && (
                <div className="flex items-center gap-3">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <div className="flex-1">
                    <div className="text-sm text-muted-foreground">Student ID</div>
                    <div className="text-sm font-medium">{profile.studentId}</div>
                  </div>
                </div>
              )}
            </div>

            <Separator />

            <div className="text-xs text-muted-foreground">
              Member since {user?.createdAt && formatDistanceToNow(new Date(user.createdAt), { addSuffix: true })}
            </div>
          </CardContent>
        </Card>

        {/* Performance & Certificates */}
        <div className="lg:col-span-2 space-y-6">
          {/* Performance Stats */}
          <Card>
            <CardHeader>
              <CardTitle>Performance Overview</CardTitle>
              <CardDescription>Your exam statistics and achievements</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-4 bg-muted rounded-lg">
                  <div className="text-3xl font-bold">{completedSessions.length}</div>
                  <div className="text-sm text-muted-foreground mt-1">Exams Taken</div>
                </div>
                <div className="text-center p-4 bg-muted rounded-lg">
                  <div className="text-3xl font-bold text-green-600">{passedSessions.length}</div>
                  <div className="text-sm text-muted-foreground mt-1">Passed</div>
                </div>
                <div className="text-center p-4 bg-muted rounded-lg">
                  <div className="text-3xl font-bold">{averagePercentage}%</div>
                  <div className="text-sm text-muted-foreground mt-1">Average Score</div>
                </div>
                <div className="text-center p-4 bg-muted rounded-lg">
                  <div className="text-3xl font-bold">{passedSessions.length}</div>
                  <div className="text-sm text-muted-foreground mt-1">Certificates</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Certificates */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>My Certificates</CardTitle>
                  <CardDescription>Download your earned certificates</CardDescription>
                </div>
                <Award className="h-8 w-8 text-primary" />
              </div>
            </CardHeader>
            <CardContent>
              {passedSessions.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Award className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No certificates earned yet</p>
                  <p className="text-sm mt-2">Pass exams to earn certificates</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {passedSessions.map((session) => (
                    <div
                      key={session.id}
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent transition-colors"
                    >
                      <div className="flex items-center gap-4 flex-1">
                        <div className="h-12 w-12 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center">
                          <Award className="h-6 w-6 text-green-600 dark:text-green-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-medium">{session.exam.title}</div>
                          <div className="text-sm text-muted-foreground">
                            Score: {session.score}/{session.totalMarks} ({Math.round(((session.score || 0) / (session.totalMarks || 1)) * 100)}%)
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {session.submittedAt && formatDistanceToNow(new Date(session.submittedAt), { addSuffix: true })}
                          </div>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => handleDownloadCertificate(session.id)}
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Download
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Exam History */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Exam History</CardTitle>
              <CardDescription>Your latest exam attempts</CardDescription>
            </CardHeader>
            <CardContent>
              {completedSessions.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <p>No exams completed yet</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {completedSessions.slice(0, 5).map((session) => (
                    <div
                      key={session.id}
                      className="flex items-center justify-between p-3 border rounded-lg"
                    >
                      <div className="flex items-center gap-3 flex-1">
                        {session.passed ? (
                          <CheckCircle className="h-5 w-5 text-green-600" />
                        ) : (
                          <XCircle className="h-5 w-5 text-red-600" />
                        )}
                        <div className="flex-1">
                          <div className="font-medium">{session.exam.title}</div>
                          <div className="text-sm text-muted-foreground">
                            {session.submittedAt && new Date(session.submittedAt).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold">
                          {session.score}/{session.totalMarks}
                        </div>
                        <Badge variant={session.passed ? "default" : "destructive"}>
                          {session.passed ? "Passed" : "Failed"}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
