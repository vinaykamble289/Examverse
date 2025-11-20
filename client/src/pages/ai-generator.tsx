import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Sparkles, FileText, Loader2, Check } from "lucide-react";
import { Separator } from "@/components/ui/separator";

interface GeneratedQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
  difficulty: string;
  explanation: string;
}

interface Document {
  id: number;
  title: string;
  topics?: string[];
}

export default function AIGenerator() {
  const [topics, setTopics] = useState("");
  const [difficulty, setDifficulty] = useState("medium");
  const [numQuestions, setNumQuestions] = useState("10");
  const [selectedDocs, setSelectedDocs] = useState<number[]>([]);
  const [generatedQuestions, setGeneratedQuestions] = useState<GeneratedQuestion[]>([]);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<GeneratedQuestion | null>(null);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: documents = [] } = useQuery<Document[]>({
    queryKey: ["/api/documents"],
    queryFn: async () => {
      const token = localStorage.getItem("token");
      const response = await fetch("/api/documents", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!response.ok) throw new Error("Failed to fetch documents");
      return response.json();
    },
  });

  const generateMutation = useMutation({
    mutationFn: async () => {
      const token = localStorage.getItem("token");
      const response = await fetch("/api/mcq/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify({
          topics: topics.split(",").map(t => t.trim()).filter(Boolean),
          difficulty,
          numQuestions: parseInt(numQuestions),
          documentIds: selectedDocs,
        }),
      });
      if (!response.ok) throw new Error("Failed to generate questions");
      return response.json();
    },
    onSuccess: (data) => {
      setGeneratedQuestions(data.questions || []);
      toast({ title: "Questions generated successfully!" });
    },
    onError: () => {
      toast({ title: "Failed to generate questions", variant: "destructive" });
    },
  });

  const addToQuestionBankMutation = useMutation({
    mutationFn: async (question: GeneratedQuestion) => {
      const token = localStorage.getItem("token");
      const response = await fetch("/api/questions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify({
          questionText: question.question,
          options: question.options,
          correctAnswer: question.correctAnswer,
          explanation: question.explanation,
          difficulty: question.difficulty,
          marks: 1,
        }),
      });
      if (!response.ok) throw new Error("Failed to add question");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/questions"] });
      toast({ title: "Question added to bank!" });
    },
    onError: () => {
      toast({ title: "Failed to add question", variant: "destructive" });
    },
  });

  const handleGenerate = () => {
    if (!topics.trim()) {
      toast({ title: "Please enter at least one topic", variant: "destructive" });
      return;
    }
    generateMutation.mutate();
  };

  const handleEdit = (index: number) => {
    setEditingIndex(index);
    setEditForm({ ...generatedQuestions[index] });
  };

  const handleSaveEdit = () => {
    if (editingIndex !== null && editForm) {
      const updated = [...generatedQuestions];
      updated[editingIndex] = editForm;
      setGeneratedQuestions(updated);
      setEditingIndex(null);
      setEditForm(null);
      toast({ title: "Question updated" });
    }
  };

  const handleAddToBank = (question: GeneratedQuestion) => {
    addToQuestionBankMutation.mutate(question);
  };

  const toggleDocument = (docId: number) => {
    setSelectedDocs(prev =>
      prev.includes(docId) ? prev.filter(id => id !== docId) : [...prev, docId]
    );
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-4xl font-bold flex items-center gap-3">
          <Sparkles className="h-9 w-9 text-primary" />
          AI Question Generator
        </h1>
        <p className="text-muted-foreground mt-2">
          Generate intelligent MCQs using AI and your document library
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Configuration</CardTitle>
              <CardDescription>Set parameters for AI generation</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="topics">Topics</Label>
                <Input
                  id="topics"
                  placeholder="Enter topics separated by commas"
                  value={topics}
                  onChange={(e) => setTopics(e.target.value)}
                  data-testid="input-topics"
                />
                <p className="text-xs text-muted-foreground">
                  e.g., Binary Search, Sorting Algorithms, Hash Tables
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="difficulty">Difficulty Level</Label>
                <Select value={difficulty} onValueChange={setDifficulty}>
                  <SelectTrigger id="difficulty" data-testid="select-difficulty">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="easy">Easy</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="hard">Hard</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="num-questions">Number of Questions</Label>
                <Input
                  id="num-questions"
                  type="number"
                  min="1"
                  max="50"
                  value={numQuestions}
                  onChange={(e) => setNumQuestions(e.target.value)}
                  data-testid="input-num-questions"
                />
              </div>

              <Separator />

              <div className="space-y-3">
                <Label>Select Documents (RAG Context)</Label>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {documents.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      No documents available
                    </p>
                  ) : (
                    documents.map((doc) => (
                      <div
                        key={doc.id}
                        className="flex items-start space-x-3 rounded-md border p-3"
                        data-testid={`document-${doc.id}`}
                      >
                        <Checkbox 
                          id={`doc-${doc.id}`}
                          checked={selectedDocs.includes(doc.id)}
                          onCheckedChange={() => toggleDocument(doc.id)}
                        />
                        <div className="flex-1 space-y-1">
                          <label
                            htmlFor={`doc-${doc.id}`}
                            className="text-sm font-medium leading-none cursor-pointer"
                          >
                            {doc.title}
                          </label>
                          {doc.topics && doc.topics.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {doc.topics.map((topic, i) => (
                                <Badge key={i} variant="secondary" className="text-xs">
                                  {topic}
                                </Badge>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <Button
                className="w-full"
                onClick={handleGenerate}
                disabled={generateMutation.isPending}
                data-testid="button-generate"
              >
                {generateMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 mr-2" />
                    Generate Questions
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Generated Questions</CardTitle>
              <CardDescription>Preview and edit AI-generated MCQs</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {generatedQuestions.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No questions generated yet</p>
                  <p className="text-sm">Configure parameters and click Generate</p>
                </div>
              ) : (
                generatedQuestions.map((q, index) => (
                  <div key={index} className="border rounded-md p-4 space-y-3" data-testid={`generated-question-${index}`}>
                    {editingIndex === index ? (
                      <div className="space-y-3">
                        <Textarea
                          value={editForm?.question || ""}
                          onChange={(e) => setEditForm(editForm ? { ...editForm, question: e.target.value } : null)}
                          rows={3}
                        />
                        {editForm?.options.map((option, i) => (
                          <Input
                            key={i}
                            value={option}
                            onChange={(e) => {
                              if (editForm) {
                                const newOptions = [...editForm.options];
                                newOptions[i] = e.target.value;
                                setEditForm({ ...editForm, options: newOptions });
                              }
                            }}
                          />
                        ))}
                        <Select
                          value={editForm?.correctAnswer}
                          onValueChange={(value) => setEditForm(editForm ? { ...editForm, correctAnswer: value } : null)}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select correct answer" />
                          </SelectTrigger>
                          <SelectContent>
                            {editForm?.options.map((opt, i) => (
                              <SelectItem key={i} value={opt}>Option {String.fromCharCode(65 + i)}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <Textarea
                          value={editForm?.explanation || ""}
                          onChange={(e) => setEditForm(editForm ? { ...editForm, explanation: e.target.value } : null)}
                          placeholder="Explanation"
                          rows={2}
                        />
                        <div className="flex gap-2">
                          <Button size="sm" onClick={handleSaveEdit} className="flex-1">
                            <Check className="h-4 w-4 mr-2" />
                            Save
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => setEditingIndex(null)} className="flex-1">
                            Cancel
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-medium leading-relaxed">{q.question}</h4>
                          <Badge
                            variant={
                              q.difficulty === "easy"
                                ? "default"
                                : q.difficulty === "medium"
                                ? "secondary"
                                : "destructive"
                            }
                          >
                            {q.difficulty}
                          </Badge>
                        </div>

                        <div className="space-y-2">
                          {q.options.map((option, i) => (
                            <div
                              key={i}
                              className={`text-sm p-2 rounded ${
                                option === q.correctAnswer
                                  ? "bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800"
                                  : "bg-muted"
                              }`}
                            >
                              {option}
                            </div>
                          ))}
                        </div>

                        {q.explanation && (
                          <div className="text-sm text-muted-foreground bg-muted p-2 rounded">
                            <strong>Explanation:</strong> {q.explanation}
                          </div>
                        )}

                        <div className="flex gap-2 pt-2">
                          <Button size="sm" variant="outline" className="flex-1" onClick={() => handleEdit(index)}>
                            Edit
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline" 
                            className="flex-1"
                            onClick={() => handleAddToBank(q)}
                            disabled={addToQuestionBankMutation.isPending}
                          >
                            {addToQuestionBankMutation.isPending ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              "Add to Bank"
                            )}
                          </Button>
                        </div>
                      </>
                    )}
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
