import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, FileText, Award, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";

export default function StudentDashboard() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  // Fetch available exams
  const { data: exams, isLoading: examsLoading } = useQuery({
    queryKey: ["/api/exams"],
  });

  // Fetch user's exam sessions
  const { data: sessions, isLoading: sessionsLoading } = useQuery({
    queryKey: ["/api/student/sessions"],
  });

  const handleRegisterExam = async (examId: number, fee: number) => {
    try {
      const token = localStorage.getItem("token");
      // Create payment
      const response = await fetch("/api/payments/create", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        credentials: "include",
        body: JSON.stringify({ examId, amount: fee }),
      });

      if (!response.ok) throw new Error("Failed to create payment");

      const payment = await response.json();

      toast({
        title: "Payment Initiated",
        description: "Redirecting to payment gateway...",
      });

      // In a real app, redirect to payment gateway
      // For now, simulate payment success
      setTimeout(async () => {
        const token = localStorage.getItem("token");
        await fetch("/api/payments/verify", {
          method: "POST",
          headers: { 
            "Content-Type": "application/json",
            ...(token && { Authorization: `Bearer ${token}` }),
          },
          credentials: "include",
          body: JSON.stringify({
            paymentId: payment.id,
            razorpayPaymentId: "pay_" + Math.random().toString(36).substr(2, 9),
            razorpaySignature: "sig_" + Math.random().toString(36).substr(2, 9),
          }),
        });

        toast({
          title: "Registration Successful",
          description: "You can now take the exam",
        });

        window.location.reload();
      }, 2000);
    } catch (error) {
      toast({
        title: "Registration Failed",
        description: error instanceof Error ? error.message : "Please try again",
        variant: "destructive",
      });
    }
  };

  const handleViewResults = (sessionId: number) => {
    setLocation(`/exam-results/${sessionId}`);
  };

  const handleDownloadCertificate = async (sessionId: number) => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`/api/certificates/${sessionId}`, {
        headers: {
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        credentials: "include",
      });

      if (!response.ok) throw new Error("Certificate not available");

      const data = await response.json();
      window.open(data.pdfUrl, "_blank");
    } catch (error) {
      toast({
        title: "Certificate Not Available",
        description: "Certificate will be available after exam completion",
        variant: "destructive",
      });
    }
  };

  if (examsLoading || sessionsLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  const availableExams = (exams as any[]) || [];
  const allSessions = (sessions as any[]) || [];
  const completedSessions = allSessions.filter((s: any) => s.submittedAt);
  const registeredExamIds = allSessions.map((s: any) => s.examId);
  
  const handleTakeExam = (examId: number) => {
    // Find the session for this exam
    const session = allSessions.find((s: any) => s.examId === examId && !s.submittedAt);
    if (session && session.examToken) {
      // Store the exam token in localStorage
      localStorage.setItem(`exam_token_${examId}`, session.examToken);
      setLocation(`/exam/${examId}`);
    } else {
      toast({
        title: "Cannot Start Exam",
        description: "No valid exam session found. Please register first.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-4xl font-bold">My Exams</h1>
        <p className="text-muted-foreground mt-2">
          Manage your examinations and track your progress
        </p>
      </div>

      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-semibold mb-4">Available Exams</h2>
          {availableExams.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-muted-foreground">
                No exams available at the moment
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {availableExams.map((exam: any) => (
                <Card key={exam.id} data-testid={`exam-card-${exam.id}`}>
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="text-lg">{exam.title}</CardTitle>
                      <Badge variant={exam.status === "live" ? "default" : "secondary"}>
                        {exam.status}
                      </Badge>
                    </div>
                    <CardDescription>{exam.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {exam.scheduledAt && (
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span>{new Date(exam.scheduledAt).toLocaleString()}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-sm">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span>{exam.duration} minutes</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                      <span>{exam.totalMarks} marks</span>
                    </div>
                  </CardContent>
                  <CardFooter>
                    {registeredExamIds.includes(exam.id) ? (
                      <Button
                        className="w-full"
                        onClick={() => handleTakeExam(exam.id)}
                        data-testid={`button-take-exam-${exam.id}`}
                      >
                        Take Exam
                      </Button>
                    ) : (
                      <Button
                        className="w-full"
                        onClick={() => handleRegisterExam(exam.id, 500)}
                        data-testid={`button-register-${exam.id}`}
                      >
                        Register & Pay ₹500
                      </Button>
                    )}
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </div>

        <div>
          <h2 className="text-2xl font-semibold mb-4">Completed Exams</h2>
          {completedSessions.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-muted-foreground">
                No completed exams yet
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {completedSessions.map((session: any) => (
                <Card key={session.id} data-testid={`completed-exam-${session.id}`}>
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="text-lg">{session.exam?.title}</CardTitle>
                      <Badge variant={session.passed ? "default" : "destructive"}>
                        {session.passed ? "Passed" : "Failed"}
                      </Badge>
                    </div>
                    <CardDescription>
                      Completed on {new Date(session.submittedAt).toLocaleDateString()}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-3">
                      <Award className="h-8 w-8 text-primary" />
                      <div>
                        <div className="text-3xl font-bold">{session.score}</div>
                        <div className="text-sm text-muted-foreground">
                          out of {session.totalMarks}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="gap-2">
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() => handleViewResults(session.id)}
                      data-testid={`button-view-results-${session.id}`}
                    >
                      View Results
                    </Button>
                    {session.passed && (
                      <Button
                        variant="outline"
                        className="flex-1"
                        onClick={() => handleDownloadCertificate(session.id)}
                        data-testid={`button-download-certificate-${session.id}`}
                      >
                        Certificate
                      </Button>
                    )}
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
