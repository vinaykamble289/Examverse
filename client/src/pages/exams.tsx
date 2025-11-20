import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Plus, Search, Calendar, Clock, FileEdit, Trash2, Loader2, BookOpen, CheckCircle } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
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

export default function Exams() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isQuestionsDialogOpen, setIsQuestionsDialogOpen] = useState(false);
  const [isViewQuestionsDialogOpen, setIsViewQuestionsDialogOpen] = useState(false);
  const [selectedExam, setSelectedExam] = useState<any>(null);
  const [selectedQuestions, setSelectedQuestions] = useState<number[]>([]);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    duration: 60,
    totalMarks: 100,
    passingMarks: 40,
    negativeMarking: "0",
    instructions: "",
    status: "draft" as "draft" | "scheduled" | "live" | "completed" | "cancelled",
    scheduledAt: "",
  });

  // Fetch exams
  const { data: exams, isLoading } = useQuery({
    queryKey: ["/api/exams"],
  });

  // Fetch all questions
  const { data: allQuestions = [] } = useQuery({
    queryKey: ["/api/questions"],
    queryFn: async () => {
      const token = localStorage.getItem("token");
      const response = await fetch("/api/questions", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!response.ok) throw new Error("Failed to fetch questions");
      return response.json();
    },
  });

  // Fetch questions for selected exam
  const { data: examQuestions = [] } = useQuery({
    queryKey: ["/api/exams", selectedExam?.id, "questions"],
    enabled: !!selectedExam && isQuestionsDialogOpen,
    queryFn: async () => {
      const token = localStorage.getItem("token");
      const response = await fetch(`/api/exams/${selectedExam.id}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!response.ok) throw new Error("Failed to fetch exam questions");
      const data = await response.json();
      return data.questions || [];
    },
  });

  // Create exam mutation
  const createExamMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const token = localStorage.getItem("token");
      const response = await fetch("/api/exams", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to create exam");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/exams"] });
      setIsCreateDialogOpen(false);
      resetForm();
      toast({ title: "Exam created successfully" });
    },
    onError: (error: any) => {
      console.error("Create exam error:", error);
      const details = error.message.includes("details") 
        ? JSON.parse(error.message.split("::")[1] || "{}").details 
        : null;
      toast({
        title: "Failed to create exam",
        description: details ? details.join(", ") : error.message,
        variant: "destructive",
      });
    },
  });

  // Update exam mutation
  const updateExamMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: typeof formData }) => {
      const token = localStorage.getItem("token");
      const response = await fetch(`/api/exams/${id}`, {
        method: "PUT",
        headers: { 
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to update exam");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/exams"] });
      setIsEditDialogOpen(false);
      setSelectedExam(null);
      resetForm();
      toast({ title: "Exam updated successfully" });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to update exam",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Delete exam mutation
  const deleteExamMutation = useMutation({
    mutationFn: async (id: number) => {
      const token = localStorage.getItem("token");
      const response = await fetch(`/api/exams/${id}`, {
        method: "DELETE",
        headers: {
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        credentials: "include",
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to delete exam");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/exams"] });
      setIsDeleteDialogOpen(false);
      setSelectedExam(null);
      toast({ title: "Exam deleted successfully" });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to delete exam",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      duration: 60,
      totalMarks: 100,
      passingMarks: 40,
      negativeMarking: "0",
      instructions: "",
      status: "draft",
      scheduledAt: "",
    });
  };

  const handleCreate = () => {
    resetForm();
    setIsCreateDialogOpen(true);
  };

  const handleEdit = (exam: any) => {
    setSelectedExam(exam);
    setFormData({
      title: exam.title,
      description: exam.description || "",
      duration: exam.duration,
      totalMarks: exam.totalMarks,
      passingMarks: exam.passingMarks,
      negativeMarking: exam.negativeMarking || "0",
      instructions: exam.instructions || "",
      status: exam.status,
      scheduledAt: exam.scheduledAt ? new Date(exam.scheduledAt).toISOString().slice(0, 16) : "",
    });
    setIsEditDialogOpen(true);
  };

  const handleDelete = (exam: any) => {
    setSelectedExam(exam);
    setIsDeleteDialogOpen(true);
  };

  const handleManageQuestions = (exam: any) => {
    setSelectedExam(exam);
    setIsQuestionsDialogOpen(true);
  };

  const handleViewQuestions = (exam: any) => {
    setSelectedExam(exam);
    setIsViewQuestionsDialogOpen(true);
  };

  // Assign questions mutation
  const assignQuestionsMutation = useMutation({
    mutationFn: async ({ examId, questionIds }: { examId: number; questionIds: number[] }) => {
      const token = localStorage.getItem("token");
      console.log("Assigning questions:", { examId, questionIds });
      
      const response = await fetch(`/api/exams/${examId}/assign-questions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify({ questionIds }),
      });
      
      const data = await response.json();
      console.log("Assignment response:", { status: response.status, data });
      
      if (!response.ok) {
        throw new Error(data.message || "Failed to assign questions");
      }
      
      return data;
    },
    onSuccess: (data) => {
      console.log("Assignment successful:", data);
      queryClient.invalidateQueries({ queryKey: ["/api/exams"] });
      queryClient.invalidateQueries({ queryKey: ["/api/exams", selectedExam?.id, "questions"] });
      setIsQuestionsDialogOpen(false);
      setSelectedQuestions([]);
      toast({ 
        title: "Questions assigned successfully",
        description: `${data.count} question(s) assigned to exam`
      });
    },
    onError: (error: any) => {
      console.error("Assignment error:", error);
      toast({ 
        title: "Failed to assign questions", 
        description: error.message || "Please try again",
        variant: "destructive" 
      });
    },
  });

  const handleAssignQuestions = async () => {
    if (!selectedExam || selectedQuestions.length === 0) {
      toast({ 
        title: "No questions selected", 
        description: "Please select at least one question",
        variant: "destructive" 
      });
      return;
    }

    try {
      console.log("Starting assignment...", { examId: selectedExam.id, questionIds: selectedQuestions });
      
      const token = localStorage.getItem("token");
      const response = await fetch(`/api/exams/${selectedExam.id}/assign-questions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify({ questionIds: selectedQuestions }),
      });
      
      console.log("Response status:", response.status);
      console.log("Response headers:", response.headers.get("content-type"));
      
      // Check if response is JSON
      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        const text = await response.text();
        console.error("Non-JSON response:", text);
        throw new Error("Server returned an invalid response. Please check server logs.");
      }
      
      const data = await response.json();
      console.log("Response data:", data);
      
      if (response.ok) {
        toast({ 
          title: "Success!", 
          description: `${data.count} question(s) assigned to exam`
        });
        setIsQuestionsDialogOpen(false);
        setSelectedQuestions([]);
        queryClient.invalidateQueries({ queryKey: ["/api/exams"] });
        queryClient.invalidateQueries({ queryKey: ["/api/exams", selectedExam.id, "questions"] });
      } else {
        throw new Error(data.message || "Failed to assign questions");
      }
    } catch (error) {
      console.error("Assignment error:", error);
      toast({ 
        title: "Failed to assign questions", 
        description: error instanceof Error ? error.message : "Please try again",
        variant: "destructive" 
      });
    }
  };

  const toggleQuestion = (questionId: number) => {
    setSelectedQuestions(prev =>
      prev.includes(questionId)
        ? prev.filter(id => id !== questionId)
        : [...prev, questionId]
    );
  };

  const handleSubmitCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const submitData: any = {
      title: formData.title,
      description: formData.description || null,
      duration: parseInt(String(formData.duration)),
      totalMarks: parseInt(String(formData.totalMarks)),
      passingMarks: parseInt(String(formData.passingMarks)),
      negativeMarking: formData.negativeMarking || "0",
      instructions: formData.instructions || null,
      status: formData.status,
    };
    
    if (formData.scheduledAt) {
      submitData.scheduledAt = new Date(formData.scheduledAt).toISOString();
      submitData.endsAt = new Date(
        new Date(formData.scheduledAt).getTime() + submitData.duration * 60000
      ).toISOString();
    }
    
    createExamMutation.mutate(submitData);
  };

  const handleSubmitEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedExam) {
      const submitData: any = {
        title: formData.title,
        description: formData.description || null,
        duration: parseInt(String(formData.duration)),
        totalMarks: parseInt(String(formData.totalMarks)),
        passingMarks: parseInt(String(formData.passingMarks)),
        negativeMarking: formData.negativeMarking || "0",
        instructions: formData.instructions || null,
        status: formData.status,
      };
      
      if (formData.scheduledAt) {
        submitData.scheduledAt = new Date(formData.scheduledAt).toISOString();
        submitData.endsAt = new Date(
          new Date(formData.scheduledAt).getTime() + submitData.duration * 60000
        ).toISOString();
      }
      
      updateExamMutation.mutate({ id: selectedExam.id, data: submitData });
    }
  };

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

  const filteredExams = ((exams as any[]) || []).filter((exam: any) =>
    exam.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold">Exams</h1>
          <p className="text-muted-foreground mt-2">
            Manage and monitor all examinations
          </p>
        </div>
        <Button onClick={handleCreate} data-testid="button-create-exam">
          <Plus className="h-4 w-4 mr-2" />
          Create Exam
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Exams</CardTitle>
          <CardDescription>Search and manage examinations</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search exams..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
                data-testid="input-search-exams"
              />
            </div>
          </div>

          {filteredExams.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              {searchQuery ? "No exams found" : "No exams created yet"}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Exam Title</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>Marks</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Scheduled Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredExams.map((exam: any) => (
                  <TableRow key={exam.id} data-testid={`exam-row-${exam.id}`}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{exam.title}</div>
                        <div className="text-sm text-muted-foreground">{exam.description}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span>{exam.duration} min</span>
                      </div>
                    </TableCell>
                    <TableCell>{exam.totalMarks}</TableCell>
                    <TableCell>{getStatusBadge(exam.status)}</TableCell>
                    <TableCell>
                      {exam.scheduledAt ? (
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span>{new Date(exam.scheduledAt).toLocaleDateString()}</span>
                        </div>
                      ) : (
                        <span className="text-muted-foreground">Not scheduled</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleManageQuestions(exam)}
                          data-testid={`button-questions-${exam.id}`}
                        >
                          <BookOpen className="h-4 w-4 mr-2" />
                          Assign
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleViewQuestions(exam)}
                          data-testid={`button-view-questions-${exam.id}`}
                        >
                          <CheckCircle className="h-4 w-4 mr-2" />
                          View
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => handleEdit(exam)}
                          data-testid={`button-edit-${exam.id}`}
                        >
                          <FileEdit className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => handleDelete(exam)}
                          data-testid={`button-delete-${exam.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Create Exam Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create New Exam</DialogTitle>
            <DialogDescription>
              Fill in the details to create a new examination
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmitCreate} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Exam Title *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="duration">Duration (minutes) *</Label>
                <Input
                  id="duration"
                  type="number"
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="totalMarks">Total Marks *</Label>
                <Input
                  id="totalMarks"
                  type="number"
                  value={formData.totalMarks}
                  onChange={(e) => setFormData({ ...formData, totalMarks: parseInt(e.target.value) })}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="passingMarks">Passing Marks *</Label>
                <Input
                  id="passingMarks"
                  type="number"
                  value={formData.passingMarks}
                  onChange={(e) => setFormData({ ...formData, passingMarks: parseInt(e.target.value) })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="negativeMarking">Negative Marking</Label>
                <Input
                  id="negativeMarking"
                  type="number"
                  step="0.25"
                  value={formData.negativeMarking}
                  onChange={(e) => setFormData({ ...formData, negativeMarking: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="status">Status *</Label>
                <Select
                  value={formData.status}
                  onValueChange={(value) => setFormData({ ...formData, status: value as any })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="scheduled">Scheduled</SelectItem>
                    <SelectItem value="live">Live</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="scheduledAt">Scheduled Date & Time</Label>
                <Input
                  id="scheduledAt"
                  type="datetime-local"
                  value={formData.scheduledAt}
                  onChange={(e) => setFormData({ ...formData, scheduledAt: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="instructions">Instructions</Label>
              <Textarea
                id="instructions"
                value={formData.instructions}
                onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
                rows={4}
                placeholder="Enter exam instructions for students..."
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsCreateDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={createExamMutation.isPending}>
                {createExamMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Create Exam
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Exam Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Exam</DialogTitle>
            <DialogDescription>
              Update the exam details
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmitEdit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit-title">Exam Title *</Label>
              <Input
                id="edit-title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-description">Description</Label>
              <Textarea
                id="edit-description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-duration">Duration (minutes) *</Label>
                <Input
                  id="edit-duration"
                  type="number"
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-totalMarks">Total Marks *</Label>
                <Input
                  id="edit-totalMarks"
                  type="number"
                  value={formData.totalMarks}
                  onChange={(e) => setFormData({ ...formData, totalMarks: parseInt(e.target.value) })}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-passingMarks">Passing Marks *</Label>
                <Input
                  id="edit-passingMarks"
                  type="number"
                  value={formData.passingMarks}
                  onChange={(e) => setFormData({ ...formData, passingMarks: parseInt(e.target.value) })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-negativeMarking">Negative Marking</Label>
                <Input
                  id="edit-negativeMarking"
                  type="number"
                  step="0.25"
                  value={formData.negativeMarking}
                  onChange={(e) => setFormData({ ...formData, negativeMarking: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-status">Status *</Label>
                <Select
                  value={formData.status}
                  onValueChange={(value) => setFormData({ ...formData, status: value as any })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="scheduled">Scheduled</SelectItem>
                    <SelectItem value="live">Live</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-scheduledAt">Scheduled Date & Time</Label>
                <Input
                  id="edit-scheduledAt"
                  type="datetime-local"
                  value={formData.scheduledAt}
                  onChange={(e) => setFormData({ ...formData, scheduledAt: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-instructions">Instructions</Label>
              <Textarea
                id="edit-instructions"
                value={formData.instructions}
                onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
                rows={4}
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsEditDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={updateExamMutation.isPending}>
                {updateExamMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Update Exam
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the exam "{selectedExam?.title}". This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => selectedExam && deleteExamMutation.mutate(selectedExam.id)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteExamMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Manage Questions Dialog */}
      <Dialog open={isQuestionsDialogOpen} onOpenChange={(open) => {
        setIsQuestionsDialogOpen(open);
        if (!open) {
          setSelectedQuestions([]);
        }
      }}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Manage Questions - {selectedExam?.title}</DialogTitle>
            <DialogDescription>
              Select questions to assign to this exam. Currently assigned: {examQuestions.length} questions
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
              <div>
                <div className="font-medium">Total Marks: {selectedExam?.totalMarks}</div>
                <div className="text-sm text-muted-foreground">
                  Selected: {selectedQuestions.length} questions
                </div>
              </div>
              <Button
                onClick={handleAssignQuestions}
                disabled={selectedQuestions.length === 0}
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                Assign Selected ({selectedQuestions.length})
              </Button>
            </div>

            <div className="space-y-2">
              <h4 className="font-medium">Available Questions</h4>
              {allQuestions.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  No questions available. Create questions first.
                </p>
              ) : (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {allQuestions.map((question: any) => {
                    const isAssigned = examQuestions.some((eq: any) => eq.id === question.id);
                    const isSelected = selectedQuestions.includes(question.id);
                    
                    return (
                      <div
                        key={question.id}
                        className={`flex items-start gap-3 p-3 border rounded-lg ${
                          isAssigned ? "bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800" : ""
                        }`}
                      >
                        <Checkbox
                          id={`question-${question.id}`}
                          checked={isSelected}
                          onCheckedChange={() => toggleQuestion(question.id)}
                          disabled={isAssigned}
                        />
                        <div className="flex-1 space-y-1">
                          <label
                            htmlFor={`question-${question.id}`}
                            className="text-sm font-medium leading-none cursor-pointer"
                          >
                            {question.questionText}
                          </label>
                          <div className="flex items-center gap-2">
                            <Badge variant={
                              question.difficulty === "easy" ? "default" :
                              question.difficulty === "medium" ? "secondary" : "destructive"
                            }>
                              {question.difficulty}
                            </Badge>
                            <Badge variant="outline">{question.marks} marks</Badge>
                            {isAssigned && (
                              <Badge variant="default">
                                <CheckCircle className="h-3 w-3 mr-1" />
                                Assigned
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {examQuestions.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-medium">Currently Assigned Questions ({examQuestions.length})</h4>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {examQuestions.map((question: any) => (
                    <div key={question.id} className="p-3 border rounded-lg bg-muted">
                      <div className="text-sm font-medium">{question.questionText}</div>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline">{question.difficulty}</Badge>
                        <Badge variant="outline">{question.marks} marks</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* View Assigned Questions Dialog */}
      <Dialog open={isViewQuestionsDialogOpen} onOpenChange={setIsViewQuestionsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Assigned Questions - {selectedExam?.title}</DialogTitle>
            <DialogDescription>
              View all questions currently assigned to this exam
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {examQuestions.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No questions assigned to this exam yet</p>
                <p className="text-sm mt-2">Click "Assign" button to add questions</p>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
                  <div>
                    <div className="font-medium">Total Questions: {examQuestions.length}</div>
                    <div className="text-sm text-muted-foreground">
                      Total Marks: {examQuestions.reduce((sum: number, q: any) => sum + (q.marks || 0), 0)}
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsViewQuestionsDialogOpen(false);
                      setTimeout(() => handleManageQuestions(selectedExam), 100);
                    }}
                  >
                    <BookOpen className="h-4 w-4 mr-2" />
                    Manage Questions
                  </Button>
                </div>

                <div className="space-y-3">
                  {examQuestions.map((question: any, index: number) => (
                    <Card key={question.id}>
                      <CardContent className="p-4">
                        <div className="space-y-3">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <Badge variant="outline">Q{index + 1}</Badge>
                                <Badge variant={
                                  question.difficulty === "easy" ? "default" :
                                  question.difficulty === "medium" ? "secondary" : "destructive"
                                }>
                                  {question.difficulty}
                                </Badge>
                                <Badge variant="outline">{question.marks} marks</Badge>
                              </div>
                              <p className="font-medium leading-relaxed">{question.questionText}</p>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <div className="text-sm font-medium text-muted-foreground">Options:</div>
                            {question.options?.map((option: string, optIndex: number) => (
                              <div
                                key={optIndex}
                                className={`text-sm p-2 rounded ${
                                  option === question.correctAnswer
                                    ? "bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 font-medium"
                                    : "bg-muted"
                                }`}
                              >
                                {String.fromCharCode(65 + optIndex)}. {option}
                                {option === question.correctAnswer && (
                                  <CheckCircle className="inline-block h-4 w-4 ml-2 text-green-600" />
                                )}
                              </div>
                            ))}
                          </div>

                          {question.explanation && (
                            <div className="text-sm p-3 bg-muted rounded-lg">
                              <div className="font-medium mb-1">Explanation:</div>
                              <div className="text-muted-foreground">{question.explanation}</div>
                            </div>
                          )}

                          {question.topics && question.topics.length > 0 && (
                            <div className="flex items-center gap-2">
                              <span className="text-sm text-muted-foreground">Topics:</span>
                              {question.topics.map((topic: string, i: number) => (
                                <Badge key={i} variant="outline" className="text-xs">
                                  {topic}
                                </Badge>
                              ))}
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
