import { useQuery } from "@tanstack/react-query";
import { useRoute, useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  CheckCircle, 
  XCircle, 
  Award, 
  Clock, 
  Target, 
  TrendingUp,
  Download,
  Home,
  Loader2,
  AlertTriangle
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Question {
  id: number;
  questionText: string;
  options: string[];
  correctAnswer: string;
  explanation?: string;
  marks: number;
}

interface Response {
  id: number;
  questionId: number;
  selectedAnswer: string;
  isCorrect: boolean;
  marksObtained: number;
}

interface ExamSession {
  id: number;
  examId: number;
  score: number;
  totalMarks: number;
  passed: boolean;
  submittedAt: string;
  startedAt: string;
  violationScore: number;
  exam: {
    title: string;
    description: string;
    passingMarks: number;
  };
}

export default function ExamResults() {
  const [match, params] = useRoute("/exam-results/:sessionId");
  const [, setLocation] = useLocation();
  const sessionId = params?.sessionId ? parseInt(params.sessionId) : null;
  const { toast } = useToast();

  // Fetch exam session details
  const { data: sessionData, isLoading } = useQuery<{
    session: ExamSession;
    questions: Question[];
    responses: Response[];
  }>({
    queryKey: ["/api/exam-results", sessionId],
    queryFn: async () => {
      const token = localStorage.getItem("token");
      const response = await fetch(`/api/exam-results/${sessionId}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!response.ok) throw new Error("Failed to fetch results");
      return response.json();
    },
    enabled: !!sessionId,
  });

  const handleDownloadCertificate = async () => {
    if (!sessionId) return;
    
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

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!sessionData) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Card className="max-w-md">
          <CardContent className="pt-6">
            <h2 className="text-xl font-bold mb-2">Results Not Found</h2>
            <p className="text-muted-foreground mb-4">
              Unable to load exam results. Please try again.
            </p>
            <Button onClick={() => setLocation("/student/dashboard")}>
              Return to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { session, questions, responses } = sessionData;
  const percentage = Math.round((session.score / session.totalMarks) * 100);
  const passingPercentage = Math.round((session.exam.passingMarks / session.totalMarks) * 100);
  
  const correctAnswers = responses.filter(r => r.isCorrect).length;
  const incorrectAnswers = responses.filter(r => !r.isCorrect && r.selectedAnswer).length;
  const unanswered = questions.length - responses.filter(r => r.selectedAnswer).length;

  const timeTaken = session.startedAt && session.submittedAt
    ? Math.round((new Date(session.submittedAt).getTime() - new Date(session.startedAt).getTime()) / 60000)
    : 0;

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold">Exam Results</h1>
            <p className="text-muted-foreground mt-2">{session.exam.title}</p>
          </div>
          <Button variant="outline" onClick={() => setLocation("/student/dashboard")}>
            <Home className="h-4 w-4 mr-2" />
            Dashboard
          </Button>
        </div>

        {/* Result Summary Card */}
        <Card className={`border-2 ${session.passed ? 'border-green-500 bg-green-50 dark:bg-green-950' : 'border-red-500 bg-red-50 dark:bg-red-950'}`}>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                {session.passed ? (
                  <div className="h-16 w-16 rounded-full bg-green-500 flex items-center justify-center">
                    <CheckCircle className="h-8 w-8 text-white" />
                  </div>
                ) : (
                  <div className="h-16 w-16 rounded-full bg-red-500 flex items-center justify-center">
                    <XCircle className="h-8 w-8 text-white" />
                  </div>
                )}
                <div>
                  <h2 className="text-3xl font-bold">
                    {session.passed ? 'Congratulations!' : 'Keep Trying!'}
                  </h2>
                  <p className="text-lg text-muted-foreground">
                    {session.passed 
                      ? 'You have successfully passed the exam' 
                      : 'You did not pass this time, but you can try again'}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-5xl font-bold">{percentage}%</div>
                <div className="text-sm text-muted-foreground">Your Score</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Score Details */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <Target className="h-8 w-8 text-primary" />
                <div>
                  <div className="text-2xl font-bold">{session.score}/{session.totalMarks}</div>
                  <div className="text-sm text-muted-foreground">Total Score</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <CheckCircle className="h-8 w-8 text-green-600" />
                <div>
                  <div className="text-2xl font-bold">{correctAnswers}</div>
                  <div className="text-sm text-muted-foreground">Correct Answers</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <XCircle className="h-8 w-8 text-red-600" />
                <div>
                  <div className="text-2xl font-bold">{incorrectAnswers}</div>
                  <div className="text-sm text-muted-foreground">Incorrect Answers</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <Clock className="h-8 w-8 text-blue-600" />
                <div>
                  <div className="text-2xl font-bold">{timeTaken} min</div>
                  <div className="text-sm text-muted-foreground">Time Taken</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Performance Analysis */}
        <Card>
          <CardHeader>
            <CardTitle>Performance Analysis</CardTitle>
            <CardDescription>Detailed breakdown of your performance</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Overall Score</span>
                <span className="text-sm font-medium">{percentage}%</span>
              </div>
              <Progress value={percentage} className="h-3" />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Passing Threshold</span>
                <span className="text-sm font-medium">{passingPercentage}%</span>
              </div>
              <Progress value={passingPercentage} className="h-2 opacity-50" />
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4">
              <div className="text-center p-4 bg-green-100 dark:bg-green-900 rounded-lg">
                <div className="text-2xl font-bold text-green-700 dark:text-green-300">{correctAnswers}</div>
                <div className="text-sm text-green-600 dark:text-green-400">Correct</div>
              </div>
              <div className="text-center p-4 bg-red-100 dark:bg-red-900 rounded-lg">
                <div className="text-2xl font-bold text-red-700 dark:text-red-300">{incorrectAnswers}</div>
                <div className="text-sm text-red-600 dark:text-red-400">Incorrect</div>
              </div>
              <div className="text-center p-4 bg-gray-100 dark:bg-gray-800 rounded-lg">
                <div className="text-2xl font-bold text-gray-700 dark:text-gray-300">{unanswered}</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Unanswered</div>
              </div>
            </div>

            {session.violationScore > 0 && (
              <div className="flex items-center gap-2 p-4 bg-yellow-100 dark:bg-yellow-900 rounded-lg">
                <AlertTriangle className="h-5 w-5 text-yellow-600" />
                <div>
                  <div className="font-medium">Violations Detected</div>
                  <div className="text-sm text-muted-foreground">
                    {session.violationScore} violation(s) were logged during the exam
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Question-wise Analysis */}
        <Card>
          <CardHeader>
            <CardTitle>Question-wise Analysis</CardTitle>
            <CardDescription>Review your answers and correct solutions</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {questions.map((question, index) => {
              const response = responses.find(r => r.questionId === question.id);
              const isCorrect = response?.isCorrect || false;
              const selectedAnswer = response?.selectedAnswer || "";

              return (
                <Card key={question.id} className={`${isCorrect ? 'border-green-200 dark:border-green-800' : selectedAnswer ? 'border-red-200 dark:border-red-800' : 'border-gray-200'}`}>
                  <CardContent className="pt-6">
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge variant="outline">Question {index + 1}</Badge>
                            <Badge variant="secondary">{question.marks} marks</Badge>
                            {isCorrect ? (
                              <Badge variant="default" className="bg-green-600">
                                <CheckCircle className="h-3 w-3 mr-1" />
                                Correct
                              </Badge>
                            ) : selectedAnswer ? (
                              <Badge variant="destructive">
                                <XCircle className="h-3 w-3 mr-1" />
                                Incorrect
                              </Badge>
                            ) : (
                              <Badge variant="outline">Not Answered</Badge>
                            )}
                          </div>
                          <p className="font-medium text-lg">{question.questionText}</p>
                        </div>
                      </div>

                      <div className="space-y-2">
                        {question.options.map((option, optIndex) => {
                          const isSelected = option === selectedAnswer;
                          const isCorrectOption = option === question.correctAnswer;

                          return (
                            <div
                              key={optIndex}
                              className={`p-3 rounded-lg border ${
                                isCorrectOption
                                  ? 'bg-green-50 dark:bg-green-950 border-green-500'
                                  : isSelected && !isCorrect
                                  ? 'bg-red-50 dark:bg-red-950 border-red-500'
                                  : 'bg-muted border-transparent'
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <span>{String.fromCharCode(65 + optIndex)}. {option}</span>
                                {isCorrectOption && (
                                  <Badge variant="default" className="bg-green-600">
                                    Correct Answer
                                  </Badge>
                                )}
                                {isSelected && !isCorrect && (
                                  <Badge variant="destructive">
                                    Your Answer
                                  </Badge>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {question.explanation && (
                        <div className="p-4 bg-blue-50 dark:bg-blue-950 rounded-lg border border-blue-200 dark:border-blue-800">
                          <div className="font-medium mb-1 text-blue-900 dark:text-blue-100">Explanation:</div>
                          <p className="text-sm text-blue-800 dark:text-blue-200">{question.explanation}</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </CardContent>
        </Card>

        {/* Actions */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-lg mb-1">What's Next?</h3>
                <p className="text-sm text-muted-foreground">
                  {session.passed 
                    ? 'Download your certificate and share your achievement!' 
                    : 'Review the solutions and try again to improve your score'}
                </p>
              </div>
              <div className="flex gap-2">
                {session.passed && (
                  <Button onClick={handleDownloadCertificate}>
                    <Award className="h-4 w-4 mr-2" />
                    Download Certificate
                  </Button>
                )}
                <Button variant="outline" onClick={() => setLocation("/student/dashboard")}>
                  <Home className="h-4 w-4 mr-2" />
                  Back to Dashboard
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
