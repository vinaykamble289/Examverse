import { useState, useEffect, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRoute, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Clock, Flag, ChevronLeft, ChevronRight, CheckCircle2, Circle, AlertTriangle, Loader2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface Question {
  id: number;
  questionText: string;
  options: string[];
  marks: number;
}

interface ExamSession {
  id: number;
  examId: number;
  startedAt: string;
  exam: {
    title: string;
    duration: number;
    totalMarks: number;
  };
}

interface Answer {
  questionId: number;
  selectedAnswer: string;
  isFlagged: boolean;
}

export default function ExamInterface() {
  const [, params] = useRoute("/exam/:id");
  const [, setLocation] = useLocation();
  const examId = params?.id ? parseInt(params.id) : null;
  
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [showSubmitDialog, setShowSubmitDialog] = useState(false);
  const [violations, setViolations] = useState(0);
  const [answers, setAnswers] = useState<Record<number, Answer>>({});
  const [timeRemaining, setTimeRemaining] = useState<number>(0);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch exam session and questions
  const { data: sessionData, isLoading: sessionLoading, error: sessionError } = useQuery<{
    session: ExamSession;
    exam: any;
    questions: Question[];
  }>({
    queryKey: ["/api/exam-session/start", examId],
    queryFn: async () => {
      const token = localStorage.getItem("token");
      const examToken = localStorage.getItem(`exam_token_${examId}`);
      
      if (!examToken) {
        toast({
          title: "No Exam Token",
          description: "Please register for the exam first from your dashboard.",
          variant: "destructive",
        });
        throw new Error("No exam token found. Please register for the exam first.");
      }

      const response = await fetch("/api/exam-session/start", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify({ examToken }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to start exam");
      }

      return response.json();
    },
    enabled: !!examId,
    retry: false,
  });

  const session = sessionData?.session;
  const exam = sessionData?.exam;
  const questions = sessionData?.questions || [];

  // Calculate time remaining
  useEffect(() => {
    if (!session || !exam) return;

    const startTime = new Date(session.startedAt).getTime();
    const duration = exam.duration * 60 * 1000; // Convert minutes to milliseconds
    const endTime = startTime + duration;

    const updateTimer = () => {
      const now = Date.now();
      const remaining = Math.max(0, endTime - now);
      setTimeRemaining(remaining);

      if (remaining === 0) {
        handleAutoSubmit();
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [session, exam]);

  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  // Save answer mutation
  const saveAnswerMutation = useMutation({
    mutationFn: async (answer: Answer) => {
      if (!session) return;
      const token = localStorage.getItem("token");
      const response = await fetch("/api/exam-session/response", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify({
          sessionId: session.id,
          questionId: answer.questionId,
          selectedAnswer: answer.selectedAnswer,
          isFlagged: answer.isFlagged,
        }),
      });
      if (!response.ok) throw new Error("Failed to save answer");
      return response.json();
    },
  });

  // Submit exam mutation
  const submitExamMutation = useMutation({
    mutationFn: async () => {
      if (!session) return;
      const token = localStorage.getItem("token");
      const response = await fetch("/api/exam-session/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify({ sessionId: session.id }),
      });
      if (!response.ok) throw new Error("Failed to submit exam");
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Exam Submitted Successfully",
        description: `Your score: ${data.score}/${data.totalMarks}`,
      });
      localStorage.removeItem(`exam_token_${examId}`);
      setLocation("/student/dashboard");
    },
    onError: () => {
      toast({
        title: "Failed to submit exam",
        variant: "destructive",
      });
    },
  });

  // Log violation mutation
  const logViolationMutation = useMutation({
    mutationFn: async (violationType: string) => {
      if (!session) return;
      const token = localStorage.getItem("token");
      const response = await fetch("/api/proctoring/violation", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify({
          sessionId: session.id,
          violationType,
          severity: 2,
          description: `${violationType} detected during exam`,
        }),
      });
      if (!response.ok) throw new Error("Failed to log violation");
      return response.json();
    },
    onSuccess: () => {
      setViolations(prev => prev + 1);
      if (violations + 1 >= 10) {
        toast({
          title: "Too Many Violations",
          description: "Your exam will be auto-submitted due to excessive violations.",
          variant: "destructive",
        });
        setTimeout(() => handleAutoSubmit(), 3000);
      }
    },
  });

  const handleAutoSubmit = () => {
    if (session) {
      submitExamMutation.mutate();
    }
  };

  const handleAnswerChange = (value: string) => {
    const currentQ = questions[currentQuestion];
    if (!currentQ) return;

    const answer: Answer = {
      questionId: currentQ.id,
      selectedAnswer: value,
      isFlagged: answers[currentQ.id]?.isFlagged || false,
    };

    setAnswers(prev => ({ ...prev, [currentQ.id]: answer }));
    saveAnswerMutation.mutate(answer);
  };

  const handleFlagQuestion = () => {
    const currentQ = questions[currentQuestion];
    if (!currentQ) return;

    const answer: Answer = {
      questionId: currentQ.id,
      selectedAnswer: answers[currentQ.id]?.selectedAnswer || "",
      isFlagged: !answers[currentQ.id]?.isFlagged,
    };

    setAnswers(prev => ({ ...prev, [currentQ.id]: answer }));
    saveAnswerMutation.mutate(answer);
  };

  const handleClearResponse = () => {
    const currentQ = questions[currentQuestion];
    if (!currentQ) return;

    const answer: Answer = {
      questionId: currentQ.id,
      selectedAnswer: "",
      isFlagged: answers[currentQ.id]?.isFlagged || false,
    };

    setAnswers(prev => ({ ...prev, [currentQ.id]: answer }));
    saveAnswerMutation.mutate(answer);
  };

  // Tab switch detection
  const handleVisibilityChange = useCallback(() => {
    if (document.hidden && session) {
      logViolationMutation.mutate("tab_switch");
      toast({
        title: "Warning: Tab Switch Detected",
        description: "Switching tabs during exam is not allowed. This has been logged.",
        variant: "destructive",
      });
    }
  }, [session]);

  // Fullscreen exit detection
  const handleFullscreenChange = useCallback(() => {
    if (!document.fullscreenElement && session) {
      logViolationMutation.mutate("suspicious_activity");
      toast({
        title: "Warning: Fullscreen Exited",
        description: "Exiting fullscreen is not allowed. This has been logged.",
        variant: "destructive",
      });
    }
  }, [session]);

  // Context menu prevention
  const handleContextMenu = useCallback((e: MouseEvent) => {
    e.preventDefault();
    toast({
      title: "Action Not Allowed",
      description: "Right-click is disabled during exam.",
      variant: "destructive",
    });
  }, []);

  // Copy/Paste prevention
  const handleCopyPaste = useCallback((e: ClipboardEvent) => {
    e.preventDefault();
    toast({
      title: "Action Not Allowed",
      description: "Copy/Paste is disabled during exam.",
      variant: "destructive",
    });
  }, []);

  useEffect(() => {
    // Add event listeners for monitoring
    document.addEventListener("visibilitychange", handleVisibilityChange);
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.addEventListener("contextmenu", handleContextMenu);
    document.addEventListener("copy", handleCopyPaste);
    document.addEventListener("paste", handleCopyPaste);
    document.addEventListener("cut", handleCopyPaste);

    // Request fullscreen
    document.documentElement.requestFullscreen?.().catch(() => {
      toast({
        title: "Fullscreen Required",
        description: "Please enable fullscreen mode for the exam.",
        variant: "destructive",
      });
    });

    // Cleanup
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.removeEventListener("contextmenu", handleContextMenu);
      document.removeEventListener("copy", handleCopyPaste);
      document.removeEventListener("paste", handleCopyPaste);
      document.removeEventListener("cut", handleCopyPaste);
    };
  }, [handleVisibilityChange, handleFullscreenChange, handleContextMenu, handleCopyPaste]);

  if (sessionLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (sessionError || (!sessionLoading && (!session || !exam))) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Card className="max-w-md">
          <CardContent className="pt-6">
            <h2 className="text-xl font-bold mb-2">Unable to Load Exam</h2>
            <p className="text-muted-foreground mb-4">
              {sessionError instanceof Error ? sessionError.message : "The exam session could not be started. Please register for the exam first."}
            </p>
            <Button onClick={() => setLocation("/student/dashboard")}>
              Return to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!session || !exam || questions.length === 0) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Card className="max-w-md">
          <CardContent className="pt-6">
            <h2 className="text-xl font-bold mb-2">No Questions Available</h2>
            <p className="text-muted-foreground mb-4">
              This exam has no questions assigned yet. Please contact your administrator.
            </p>
            <Button onClick={() => setLocation("/student/dashboard")}>
              Return to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const currentQ = questions[currentQuestion];
  const currentAnswer = answers[currentQ?.id];

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-card px-6 py-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div>
              <div className="font-bold">{exam.title}</div>
              <div className="text-sm text-muted-foreground">
                Total Marks: {exam.totalMarks}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-primary" />
              <span className="text-lg font-bold font-mono" data-testid="text-timer">
                {formatTime(timeRemaining)}
              </span>
            </div>
            <div className="text-sm text-muted-foreground">
              Question {currentQuestion + 1} of {questions.length}
            </div>
            {violations > 0 && (
              <Badge variant="destructive" className="flex items-center gap-1">
                <AlertTriangle className="h-3 w-3" />
                {violations} Violation{violations !== 1 ? 's' : ''}
              </Badge>
            )}
            <Button
              variant="default"
              onClick={() => setShowSubmitDialog(true)}
              data-testid="button-submit-exam"
            >
              Submit Exam
            </Button>
          </div>
        </div>
      </header>

      <div className="flex">
        <main className="flex-1 p-6 max-w-4xl mx-auto">
          <Card>
            <CardContent className="p-8">
              <div className="space-y-6">
                <div>
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="outline">Question {currentQuestion + 1}</Badge>
                        <Badge variant="secondary">{currentQ.marks} marks</Badge>
                      </div>
                      <h2 className="text-2xl font-semibold leading-relaxed">
                        {currentQ.questionText}
                      </h2>
                    </div>
                    {currentAnswer?.isFlagged && (
                      <Badge variant="outline" className="shrink-0">
                        <Flag className="h-3 w-3 mr-1" />
                        Flagged
                      </Badge>
                    )}
                  </div>
                </div>

                <RadioGroup 
                  value={currentAnswer?.selectedAnswer || ""} 
                  onValueChange={handleAnswerChange}
                >
                  <div className="space-y-3">
                    {currentQ.options.map((option, index) => (
                      <div
                        key={index}
                        className="flex items-center space-x-3 rounded-md border p-4 hover:bg-accent transition-colors cursor-pointer"
                        data-testid={`option-${index}`}
                      >
                        <RadioGroupItem value={option} id={`option-${index}`} />
                        <Label
                          htmlFor={`option-${index}`}
                          className="flex-1 cursor-pointer text-base"
                        >
                          {option}
                        </Label>
                      </div>
                    ))}
                  </div>
                </RadioGroup>

                <div className="flex items-center justify-between pt-6 border-t">
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={handleFlagQuestion}
                      data-testid="button-flag-question"
                    >
                      <Flag className={`h-4 w-4 mr-2 ${currentAnswer?.isFlagged ? 'fill-current' : ''}`} />
                      {currentAnswer?.isFlagged ? 'Unflag' : 'Flag for Review'}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={handleClearResponse}
                      disabled={!currentAnswer?.selectedAnswer}
                      data-testid="button-clear-response"
                    >
                      Clear Response
                    </Button>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
                      disabled={currentQuestion === 0}
                      data-testid="button-previous"
                    >
                      <ChevronLeft className="h-4 w-4 mr-2" />
                      Previous
                    </Button>
                    <Button
                      onClick={() =>
                        setCurrentQuestion(Math.min(questions.length - 1, currentQuestion + 1))
                      }
                      disabled={currentQuestion === questions.length - 1}
                      data-testid="button-next"
                    >
                      Next
                      <ChevronRight className="h-4 w-4 ml-2" />
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="mt-4 text-sm text-muted-foreground text-center">
            {saveAnswerMutation.isPending ? "Saving..." : "Auto-saved"}
          </div>
        </main>

        <aside className="w-80 border-l bg-card p-6 overflow-y-auto">
          <h3 className="text-lg font-semibold mb-4">Question Palette</h3>
          <div className="grid grid-cols-5 gap-2">
            {questions.map((q, index) => {
              const answer = answers[q.id];
              const isAnswered = !!answer?.selectedAnswer;
              const isFlagged = !!answer?.isFlagged;
              
              return (
                <button
                  key={q.id}
                  onClick={() => setCurrentQuestion(index)}
                  className={`
                    aspect-square rounded-md border flex items-center justify-center text-sm font-medium
                    hover:bg-accent transition-colors relative
                    ${currentQuestion === index ? "bg-primary text-primary-foreground" : ""}
                  `}
                  data-testid={`palette-question-${index + 1}`}
                >
                  {index + 1}
                  {isAnswered && (
                    <CheckCircle2 className="h-3 w-3 absolute -top-1 -right-1 text-green-600" />
                  )}
                  {isFlagged && (
                    <Flag className="h-3 w-3 absolute -bottom-1 -right-1 text-orange-600 fill-current" />
                  )}
                  {!isAnswered && !isFlagged && (
                    <Circle className="h-3 w-3 absolute -top-1 -right-1 text-muted-foreground" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-6 space-y-2 text-sm">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <span>Answered: {Object.values(answers).filter(a => a.selectedAnswer).length}</span>
            </div>
            <div className="flex items-center gap-2">
              <Flag className="h-4 w-4 text-orange-600" />
              <span>Flagged: {Object.values(answers).filter(a => a.isFlagged).length}</span>
            </div>
            <div className="flex items-center gap-2">
              <Circle className="h-4 w-4 text-muted-foreground" />
              <span>Unanswered: 1</span>
            </div>
          </div>
        </aside>
      </div>

      <AlertDialog open={showSubmitDialog} onOpenChange={setShowSubmitDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Submit Exam?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to submit your exam? You won't be able to make changes after submission.
              <div className="mt-4 space-y-2 text-sm">
                <div>Answered: {Object.values(answers).filter(a => a.selectedAnswer).length} / {questions.length}</div>
                <div>Flagged: {Object.values(answers).filter(a => a.isFlagged).length}</div>
                {violations > 0 && (
                  <div className="text-destructive">Violations: {violations}</div>
                )}
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-submit">Review Answers</AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => submitExamMutation.mutate()}
              disabled={submitExamMutation.isPending}
              data-testid="button-confirm-submit"
            >
              {submitExamMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Submit Exam
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
