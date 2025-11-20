import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  hashPassword, 
  comparePassword, 
  generateToken, 
  authMiddleware, 
  roleMiddleware,
  generateExamToken,
  type AuthRequest 
} from "./lib/auth";
import { generateMCQs, generateEmbedding, chunkText, cosineSimilarity } from "./lib/gemini";
import { sendVerificationEmail, sendExamCredentials, sendCertificate } from "./lib/mail";
import { 
  insertUserSchema, 
  insertExamSchema, 
  insertSectionSchema,
  insertQuestionSchema,
  insertSessionSchema,
  insertResponseSchema,
  insertPaymentSchema,
  insertDocumentSchema,
  insertViolationSchema
} from "@shared/schema";
import { z } from "zod";
import { db } from "./db";
import { documentChunks, chunkEmbeddings, questions, certificates } from "@shared/schema";
import { eq } from "drizzle-orm";

// Certificate HTML generator
function generateCertificateHTML(data: {
  studentName: string;
  examTitle: string;
  score: number;
  totalMarks: number;
  date: string;
  certificateId: string;
}) {
  const percentage = Math.round((data.score / data.totalMarks) * 100);
  
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Certificate of Achievement</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'Georgia', serif;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }
    .certificate {
      background: white;
      max-width: 900px;
      width: 100%;
      padding: 60px;
      border: 20px solid #f0f0f0;
      box-shadow: 0 20px 60px rgba(0,0,0,0.3);
      position: relative;
    }
    .certificate::before {
      content: '';
      position: absolute;
      top: 30px;
      left: 30px;
      right: 30px;
      bottom: 30px;
      border: 3px solid #667eea;
      pointer-events: none;
    }
    .header {
      text-align: center;
      margin-bottom: 40px;
    }
    .logo {
      font-size: 48px;
      color: #667eea;
      margin-bottom: 10px;
    }
    .title {
      font-size: 42px;
      color: #333;
      margin-bottom: 10px;
      font-weight: bold;
      letter-spacing: 2px;
    }
    .subtitle {
      font-size: 18px;
      color: #666;
      font-style: italic;
    }
    .content {
      text-align: center;
      margin: 40px 0;
    }
    .awarded-to {
      font-size: 16px;
      color: #666;
      margin-bottom: 15px;
      text-transform: uppercase;
      letter-spacing: 3px;
    }
    .student-name {
      font-size: 48px;
      color: #667eea;
      margin: 20px 0;
      font-weight: bold;
      border-bottom: 3px solid #667eea;
      display: inline-block;
      padding-bottom: 10px;
    }
    .description {
      font-size: 18px;
      color: #555;
      margin: 30px 0;
      line-height: 1.8;
    }
    .exam-title {
      font-size: 28px;
      color: #333;
      font-weight: bold;
      margin: 20px 0;
    }
    .score-section {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 20px;
      border-radius: 10px;
      margin: 30px 0;
      display: inline-block;
    }
    .score {
      font-size: 36px;
      font-weight: bold;
    }
    .footer {
      margin-top: 50px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
    }
    .signature-section {
      text-align: center;
    }
    .signature-line {
      border-top: 2px solid #333;
      width: 200px;
      margin: 10px auto;
    }
    .signature-label {
      font-size: 14px;
      color: #666;
      margin-top: 5px;
    }
    .certificate-id {
      font-size: 12px;
      color: #999;
      text-align: center;
      margin-top: 30px;
    }
    .date {
      font-size: 14px;
      color: #666;
    }
    @media print {
      body { background: white; }
      .certificate { box-shadow: none; }
    }
  </style>
</head>
<body>
  <div class="certificate">
    <div class="header">
      <div class="logo">🎓</div>
      <div class="title">CERTIFICATE</div>
      <div class="subtitle">of Achievement</div>
    </div>
    
    <div class="content">
      <div class="awarded-to">This is to certify that</div>
      <div class="student-name">${data.studentName}</div>
      
      <div class="description">
        has successfully completed the examination
      </div>
      
      <div class="exam-title">${data.examTitle}</div>
      
      <div class="score-section">
        <div>Score Achieved</div>
        <div class="score">${data.score} / ${data.totalMarks}</div>
        <div>(${percentage}%)</div>
      </div>
      
      <div class="description">
        Demonstrating excellent knowledge and understanding of the subject matter
      </div>
    </div>
    
    <div class="footer">
      <div class="signature-section">
        <div class="signature-line"></div>
        <div class="signature-label">Authorized Signature</div>
        <div class="date">${data.date}</div>
      </div>
      
      <div class="signature-section">
        <div class="signature-line"></div>
        <div class="signature-label">Director</div>
        <div class="date">ExamVerse Platform</div>
      </div>
    </div>
    
    <div class="certificate-id">
      Certificate ID: ${data.certificateId}
    </div>
  </div>
</body>
</html>
  `.trim();
}

export async function registerRoutes(app: Express): Promise<Server> {
  
  app.post("/api/auth/register", async (req, res) => {
    try {
      const { profile: profileData, ...userData } = req.body;
      const validatedData = insertUserSchema.parse(userData);
      
      const existingUser = await storage.getUserByEmail(validatedData.email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }

      const hashedPassword = await hashPassword(validatedData.password);
      const verificationToken = Math.random().toString(36).substring(7);

      const user = await storage.createUser({
        ...validatedData,
        password: hashedPassword,
      });

      // Create profile if profile data is provided
      if (profileData) {
        try {
          await storage.createProfile({
            userId: user.id,
            ...profileData,
          });
        } catch (profileError) {
          console.error("Profile creation error:", profileError);
          // Continue even if profile creation fails
        }
      }

      if (process.env.SMTP_USER) {
        await sendVerificationEmail(user.email, verificationToken);
      }

      const token = generateToken({
        userId: user.id,
        email: user.email,
        role: user.role,
      });

      res.status(201).json({
        user: { id: user.id, email: user.email, name: user.name, role: user.role },
        token,
      });
    } catch (error) {
      console.error("Registration error:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ 
        message: "Registration failed",
        error: process.env.NODE_ENV === 'development' ? String(error) : undefined
      });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;

      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const isValidPassword = await comparePassword(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const token = generateToken({
        userId: user.id,
        email: user.email,
        role: user.role,
      });

      res.json({
        user: { id: user.id, email: user.email, name: user.name, role: user.role },
        token,
      });
    } catch (error) {
      res.status(500).json({ message: "Login failed" });
    }
  });

  app.get("/api/auth/me", authMiddleware, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const user = await storage.getUser(req.user.userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      res.json({
        user: { id: user.id, email: user.email, name: user.name, role: user.role },
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to get user" });
    }
  });

  app.put("/api/auth/update-profile", authMiddleware, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const { name, email } = req.body;
      await storage.updateUser(req.user.userId, { name, email });

      res.json({ message: "Profile updated successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  app.put("/api/auth/change-password", authMiddleware, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const { currentPassword, newPassword } = req.body;
      const user = await storage.getUser(req.user.userId);

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const isValidPassword = await comparePassword(currentPassword, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Current password is incorrect" });
      }

      const hashedPassword = await hashPassword(newPassword);
      await storage.updateUser(req.user.userId, { password: hashedPassword });

      res.json({ message: "Password changed successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to change password" });
    }
  });

  app.get("/api/profile", authMiddleware, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const profile = await storage.getProfile(req.user.userId);
      res.json(profile || {});
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch profile" });
    }
  });

  app.post("/api/exams", authMiddleware, roleMiddleware(["admin", "examiner", "super_admin"]), async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      // Convert ISO string dates to Date objects for Drizzle
      const examData = {
        ...req.body,
        scheduledAt: req.body.scheduledAt ? new Date(req.body.scheduledAt) : undefined,
        endsAt: req.body.endsAt ? new Date(req.body.endsAt) : undefined,
      };

      console.log("Received exam data:", JSON.stringify(req.body, null, 2));
      const validatedData = insertExamSchema.parse(examData);
      const exam = await storage.createExam(validatedData, req.user.userId);

      res.status(201).json(exam);
    } catch (error) {
      if (error instanceof z.ZodError) {
        console.error("Validation errors:", JSON.stringify(error.errors, null, 2));
        return res.status(400).json({ 
          message: "Validation error", 
          errors: error.errors,
          details: error.errors.map(e => `${e.path.join('.')}: ${e.message}`)
        });
      }
      console.error("Exam creation error:", error);
      res.status(500).json({ message: "Failed to create exam", error: String(error) });
    }
  });

  app.get("/api/exams", authMiddleware, async (req: AuthRequest, res) => {
    try {
      const exams = await storage.getAllExams();
      res.json(exams);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch exams" });
    }
  });

  app.get("/api/exams/:id", authMiddleware, async (req: AuthRequest, res) => {
    try {
      const exam = await storage.getExam(parseInt(req.params.id));
      if (!exam) {
        return res.status(404).json({ message: "Exam not found" });
      }

      const sections = await storage.getSectionsByExam(exam.id);
      const questions = await storage.getQuestionsByExam(exam.id);

      res.json({ ...exam, sections, questions });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch exam" });
    }
  });

  app.put("/api/exams/:id", authMiddleware, roleMiddleware(["admin", "examiner", "super_admin"]), async (req: AuthRequest, res) => {
    try {
      // Convert ISO string dates to Date objects for Drizzle
      const examData = {
        ...req.body,
        scheduledAt: req.body.scheduledAt ? new Date(req.body.scheduledAt) : undefined,
        endsAt: req.body.endsAt ? new Date(req.body.endsAt) : undefined,
      };

      const validatedData = insertExamSchema.partial().parse(examData);
      await storage.updateExam(parseInt(req.params.id), validatedData);

      res.json({ message: "Exam updated successfully" });
    } catch (error) {
      if (error instanceof z.ZodError) {
        console.error("Update validation errors:", error.errors);
        return res.status(400).json({ 
          message: "Validation error", 
          errors: error.errors,
          details: error.errors.map(e => `${e.path.join('.')}: ${e.message}`)
        });
      }
      console.error("Exam update error:", error);
      res.status(500).json({ message: "Failed to update exam", error: String(error) });
    }
  });

  app.delete("/api/exams/:id", authMiddleware, roleMiddleware(["admin", "super_admin"]), async (req: AuthRequest, res) => {
    try {
      await storage.deleteExam(parseInt(req.params.id));
      res.json({ message: "Exam deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete exam" });
    }
  });

  app.post("/api/exams/:id/assign-questions", authMiddleware, roleMiddleware(["admin", "examiner", "super_admin"]), async (req: AuthRequest, res) => {
    console.log("=== ASSIGN QUESTIONS ENDPOINT HIT ===");
    console.log("URL:", req.url);
    console.log("Method:", req.method);
    console.log("Params:", req.params);
    console.log("Body:", req.body);
    
    try {
      const examId = parseInt(req.params.id);
      const { questionIds } = req.body;

      console.log("Assigning questions:", { examId, questionIds });

      if (!Array.isArray(questionIds) || questionIds.length === 0) {
        return res.status(400).json({ message: "Question IDs must be a non-empty array" });
      }

      // Verify exam exists
      const exam = await storage.getExam(examId);
      if (!exam) {
        return res.status(404).json({ message: "Exam not found" });
      }

      // Update questions to assign them to the exam
      let successCount = 0;
      for (const questionId of questionIds) {
        try {
          await db.update(questions).set({ examId }).where(eq(questions.id, questionId));
          successCount++;
        } catch (err) {
          console.error(`Failed to assign question ${questionId}:`, err);
        }
      }

      console.log(`Successfully assigned ${successCount} questions to exam ${examId}`);
      const response = { message: "Questions assigned successfully", count: successCount };
      console.log("Sending response:", response);
      
      // Ensure we're sending JSON
      res.setHeader('Content-Type', 'application/json');
      res.status(200).json(response);
    } catch (error) {
      console.error("=== ASSIGN QUESTIONS ERROR ===");
      console.error("Error:", error);
      console.error("Stack:", error instanceof Error ? error.stack : "No stack trace");
      
      // Ensure we're sending JSON even on error
      res.setHeader('Content-Type', 'application/json');
      res.status(500).json({ 
        message: "Failed to assign questions",
        error: process.env.NODE_ENV === 'development' ? String(error) : undefined
      });
    }
  });

  app.post("/api/sections", authMiddleware, roleMiddleware(["admin", "examiner", "super_admin"]), async (req: AuthRequest, res) => {
    try {
      const validatedData = insertSectionSchema.parse(req.body);
      const section = await storage.createSection(validatedData);

      res.status(201).json(section);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create section" });
    }
  });

  app.get("/api/questions", authMiddleware, async (req: AuthRequest, res) => {
    try {
      const questions = await db.query.questions.findMany({
        orderBy: (questions, { desc }) => [desc(questions.id)],
      });
      res.json(questions);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch questions" });
    }
  });

  app.post("/api/questions", authMiddleware, roleMiddleware(["admin", "examiner", "super_admin"]), async (req: AuthRequest, res) => {
    try {
      const validatedData = insertQuestionSchema.parse(req.body);
      const question = await storage.createQuestion(validatedData);

      res.status(201).json(question);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create question" });
    }
  });

  app.put("/api/questions/:id", authMiddleware, roleMiddleware(["admin", "examiner", "super_admin"]), async (req: AuthRequest, res) => {
    try {
      const validatedData = insertQuestionSchema.partial().parse(req.body);
      await storage.updateQuestion(parseInt(req.params.id), validatedData);
      res.json({ message: "Question updated successfully" });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update question" });
    }
  });

  app.delete("/api/questions/:id", authMiddleware, roleMiddleware(["admin", "super_admin"]), async (req: AuthRequest, res) => {
    try {
      await storage.deleteQuestion(parseInt(req.params.id));
      res.json({ message: "Question deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete question" });
    }
  });

  app.post("/api/mcq/generate", authMiddleware, roleMiddleware(["admin", "examiner", "super_admin"]), async (req: AuthRequest, res) => {
    try {
      const { topics, difficulty, numQuestions, documentIds } = req.body;

      let context = "";
      
      if (documentIds && documentIds.length > 0) {
        const chunks = await db.select()
          .from(documentChunks)
          .where(eq(documentChunks.documentId, documentIds[0]))
          .limit(5);
        
        context = chunks.map(c => c.chunkText).join("\n\n");
      }

      const questions = await generateMCQs({
        topics: topics || [],
        difficulty: difficulty || "medium",
        numQuestions: numQuestions || 5,
        context,
      });

      res.json({ questions });
    } catch (error) {
      res.status(500).json({ message: "Failed to generate MCQs", error: String(error) });
    }
  });

  app.post("/api/documents", authMiddleware, roleMiddleware(["admin", "examiner", "super_admin"]), async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const validatedData = insertDocumentSchema.parse(req.body);
      const document = await storage.createDocument(validatedData, req.user.userId);

      const chunks = chunkText(document.content, 500);
      
      for (let i = 0; i < chunks.length; i++) {
        const [chunk] = await db.insert(documentChunks).values({
          documentId: document.id,
          chunkText: chunks[i],
          chunkIndex: i,
        }).returning();

        const embedding = await generateEmbedding(chunks[i]);
        
        await db.insert(chunkEmbeddings).values({
          chunkId: chunk.id,
          embedding: JSON.stringify(embedding),
        });
      }

      res.status(201).json(document);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create document", error: String(error) });
    }
  });

  app.get("/api/documents", authMiddleware, async (req: AuthRequest, res) => {
    try {
      const documents = await storage.getAllDocuments();
      res.json(documents);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch documents" });
    }
  });

  app.post("/api/payments/create", authMiddleware, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const { examId, amount } = req.body;

      const payment = await storage.createPayment({
        studentId: req.user.userId,
        examId,
        amount: amount.toString(),
        currency: "INR",
        status: "pending",
      });

      res.status(201).json(payment);
    } catch (error) {
      res.status(500).json({ message: "Failed to create payment" });
    }
  });

  app.post("/api/payments/verify", authMiddleware, async (req: AuthRequest, res) => {
    try {
      const { paymentId, razorpayPaymentId, razorpaySignature } = req.body;

      await storage.updatePayment(paymentId, {
        razorpayPaymentId,
        razorpaySignature,
        status: "success",
      });

      const payment = await db.query.payments.findFirst({
        where: (payments, { eq }) => eq(payments.id, paymentId),
      });

      if (payment) {
        const examToken = generateExamToken();
        
        await storage.createSession({
          studentId: payment.studentId,
          examId: payment.examId,
          examToken,
        });

        const exam = await storage.getExam(payment.examId);
        const user = await storage.getUser(payment.studentId);

        if (exam && user && process.env.SMTP_USER) {
          await sendExamCredentials(
            user.email,
            exam.title,
            examToken,
            exam.scheduledAt || new Date()
          );
        }

        res.json({ message: "Payment verified", examToken });
      } else {
        res.status(404).json({ message: "Payment not found" });
      }
    } catch (error) {
      res.status(500).json({ message: "Payment verification failed" });
    }
  });

  app.post("/api/exam-session/start", authMiddleware, async (req: AuthRequest, res) => {
    try {
      const { examToken } = req.body;

      const session = await storage.getSessionByToken(examToken);
      if (!session) {
        return res.status(404).json({ message: "Invalid exam token" });
      }

      if (session.startedAt) {
        return res.status(400).json({ message: "Exam already started" });
      }

      await storage.updateSession(session.id, { startedAt: new Date() });

      const exam = await storage.getExam(session.examId);
      const questions = await storage.getQuestionsByExam(session.examId);

      res.json({
        session: { ...session, startedAt: new Date() },
        exam,
        questions: questions.map(q => ({
          id: q.id,
          questionText: q.questionText,
          options: q.options,
          marks: q.marks,
        })),
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to start exam session" });
    }
  });

  app.post("/api/exam-session/response", authMiddleware, async (req: AuthRequest, res) => {
    try {
      const validatedData = insertResponseSchema.parse(req.body);
      const response = await storage.createResponse(validatedData);

      res.status(201).json(response);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to save response" });
    }
  });

  app.post("/api/exam-session/submit", authMiddleware, async (req: AuthRequest, res) => {
    try {
      const { sessionId } = req.body;

      const session = await storage.getSession(sessionId);
      if (!session) {
        return res.status(404).json({ message: "Session not found" });
      }

      const responses = await storage.getResponsesBySession(sessionId);
      const questions = await storage.getQuestionsByExam(session.examId);

      let score = 0;
      let totalMarks = 0;

      for (const question of questions) {
        totalMarks += question.marks;
        const response = responses.find(r => r.questionId === question.id);
        
        if (response && response.selectedAnswer === question.correctAnswer) {
          score += question.marks;
        }
      }

      const exam = await storage.getExam(session.examId);
      const passed = exam ? score >= exam.passingMarks : false;

      await storage.updateSession(sessionId, {
        submittedAt: new Date(),
        score,
        totalMarks,
        passed,
      });

      res.json({ score, totalMarks, passed });
    } catch (error) {
      res.status(500).json({ message: "Failed to submit exam" });
    }
  });

  app.post("/api/proctoring/violation", authMiddleware, async (req: AuthRequest, res) => {
    try {
      const validatedData = insertViolationSchema.parse(req.body);
      const violation = await storage.createViolation(validatedData);

      const session = await storage.getSession(violation.sessionId);
      if (session) {
        const newViolationScore = (session.violationScore || 0) + (validatedData.severity || 1);
        
        await storage.updateSession(violation.sessionId, {
          violationScore: newViolationScore,
        });

        if (newViolationScore >= 10) {
          await storage.updateSession(violation.sessionId, {
            submittedAt: new Date(),
            autoSubmitted: true,
          });

          return res.json({ message: "Exam auto-submitted due to violations", violation });
        }
      }

      res.status(201).json(violation);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to log violation" });
    }
  });

  app.get("/api/proctoring/sessions", authMiddleware, roleMiddleware(["proctor", "admin", "super_admin"]), async (req: AuthRequest, res) => {
    try {
      const activeSessions = await db.query.studentExamSessions.findMany({
        where: (sessions, { isNull }) => isNull(sessions.submittedAt),
        with: {
          student: true,
          exam: true,
        },
      });

      res.json(activeSessions);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch active sessions" });
    }
  });

  app.get("/api/proctoring/violations/:sessionId", authMiddleware, roleMiddleware(["proctor", "admin", "super_admin"]), async (req: AuthRequest, res) => {
    try {
      const violations = await storage.getViolationsBySession(parseInt(req.params.sessionId));
      res.json(violations);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch violations" });
    }
  });

  app.get("/api/student/sessions", authMiddleware, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const sessions = await db.query.studentExamSessions.findMany({
        where: (sessions, { eq }) => eq(sessions.studentId, req.user!.userId),
        with: {
          exam: true,
        },
      });

      res.json(sessions);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch sessions" });
    }
  });

  app.get("/api/exam-results/:sessionId", authMiddleware, async (req: AuthRequest, res) => {
    try {
      const sessionId = parseInt(req.params.sessionId);

      // Get session details
      const session = await db.query.studentExamSessions.findFirst({
        where: (sessions, { eq }) => eq(sessions.id, sessionId),
        with: {
          exam: true,
        },
      });

      if (!session) {
        return res.status(404).json({ message: "Session not found" });
      }

      // Get all questions for the exam
      const examQuestions = await storage.getQuestionsByExam(session.examId);

      // Get all responses for the session
      const sessionResponses = await storage.getResponsesBySession(sessionId);

      res.json({
        session,
        questions: examQuestions,
        responses: sessionResponses,
      });
    } catch (error) {
      console.error("Exam results error:", error);
      res.status(500).json({ message: "Failed to fetch exam results" });
    }
  });

  app.get("/api/certificates/:sessionId", authMiddleware, async (req: AuthRequest, res) => {
    try {
      const sessionId = parseInt(req.params.sessionId);
      
      const certificate = await db.query.certificates.findFirst({
        where: (certificates, { eq }) => eq(certificates.sessionId, sessionId),
      });

      if (!certificate) {
        return res.status(404).json({ message: "Certificate not found" });
      }

      res.json(certificate);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch certificate" });
    }
  });

  app.get("/api/certificates/generate/:sessionId", authMiddleware, async (req: AuthRequest, res) => {
    console.log("=== CERTIFICATE GENERATION REQUEST ===");
    console.log("Session ID:", req.params.sessionId);
    
    try {
      const sessionId = parseInt(req.params.sessionId);
      
      // Get session details
      const session = await db.query.studentExamSessions.findFirst({
        where: (sessions, { eq }) => eq(sessions.id, sessionId),
        with: {
          student: true,
          exam: true,
        },
      });

      console.log("Session found:", session ? "Yes" : "No");

      if (!session) {
        res.setHeader('Content-Type', 'application/json');
        return res.status(404).json({ message: "Session not found" });
      }

      console.log("Session passed:", session.passed);

      if (!session.passed) {
        res.setHeader('Content-Type', 'application/json');
        return res.status(400).json({ message: "Certificate only available for passed exams" });
      }

      // Check if certificate already exists
      let certificate = await db.query.certificates.findFirst({
        where: (certificates, { eq }) => eq(certificates.sessionId, sessionId),
      });

      console.log("Existing certificate:", certificate ? "Yes" : "No");

      // Generate certificate if it doesn't exist
      if (!certificate) {
        const certificateId = `CERT-${Date.now()}-${sessionId}`;
        
        console.log("Creating new certificate:", certificateId);
        
        // Save certificate record first
        const [newCert] = await db.insert(certificates).values({
          sessionId,
          certificateId,
          pdfUrl: `/api/certificates/view/${sessionId}`,
        }).returning();

        certificate = newCert;
        console.log("Certificate created successfully");
      }

      // Return the certificate view URL
      const response = {
        certificateId: certificate.certificateId,
        certificateUrl: `/api/certificates/view/${sessionId}`,
        issuedAt: certificate.issuedAt,
      };
      
      console.log("Sending response:", response);
      res.setHeader('Content-Type', 'application/json');
      res.status(200).json(response);
    } catch (error) {
      console.error("=== CERTIFICATE GENERATION ERROR ===");
      console.error("Error:", error);
      res.setHeader('Content-Type', 'application/json');
      res.status(500).json({ message: "Failed to generate certificate", error: String(error) });
    }
  });

  app.get("/api/certificates/view/:sessionId", async (req, res) => {
    try {
      const sessionId = parseInt(req.params.sessionId);
      
      // Get session details
      const session = await db.query.studentExamSessions.findFirst({
        where: (sessions, { eq }) => eq(sessions.id, sessionId),
        with: {
          student: true,
          exam: true,
        },
      });

      if (!session) {
        return res.status(404).send("<h1>Certificate not found</h1>");
      }

      if (!session.passed) {
        return res.status(400).send("<h1>Certificate only available for passed exams</h1>");
      }

      // Get certificate record
      const certificate = await db.query.certificates.findFirst({
        where: (certificates, { eq }) => eq(certificates.sessionId, sessionId),
      });

      if (!certificate) {
        return res.status(404).send("<h1>Certificate not generated yet</h1>");
      }

      // Generate certificate HTML
      const certificateHtml = generateCertificateHTML({
        studentName: session.student.name,
        examTitle: session.exam.title,
        score: session.score || 0,
        totalMarks: session.totalMarks || 0,
        date: session.submittedAt ? new Date(session.submittedAt).toLocaleDateString() : new Date().toLocaleDateString(),
        certificateId: certificate.certificateId,
      });

      // Send HTML directly
      res.setHeader('Content-Type', 'text/html');
      res.send(certificateHtml);
    } catch (error) {
      console.error("Certificate view error:", error);
      res.status(500).send("<h1>Failed to load certificate</h1>");
    }
  });

  app.get("/api/users", authMiddleware, roleMiddleware(["admin", "super_admin"]), async (req: AuthRequest, res) => {
    try {
      const allUsers = await db.query.users.findMany({
        columns: {
          id: true,
          name: true,
          email: true,
          role: true,
          createdAt: true,
        },
        orderBy: (users, { desc }) => [desc(users.createdAt)],
      });
      res.json(allUsers);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.get("/api/admin/all-sessions", authMiddleware, roleMiddleware(["admin", "super_admin"]), async (req: AuthRequest, res) => {
    try {
      const sessions = await db.query.studentExamSessions.findMany({
        with: {
          student: true,
          exam: true,
        },
        orderBy: (sessions, { desc }) => [desc(sessions.createdAt)],
      });
      res.json(sessions);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch sessions" });
    }
  });

  app.get("/api/admin/student-sessions/:studentId", authMiddleware, roleMiddleware(["admin", "super_admin"]), async (req: AuthRequest, res) => {
    try {
      const sessions = await db.query.studentExamSessions.findMany({
        where: (sessions, { eq }) => eq(sessions.studentId, parseInt(req.params.studentId)),
        with: {
          exam: true,
        },
        orderBy: (sessions, { desc }) => [desc(sessions.createdAt)],
      });
      res.json(sessions);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch student sessions" });
    }
  });

  app.get("/api/analytics/overview", authMiddleware, roleMiddleware(["admin", "super_admin"]), async (req: AuthRequest, res) => {
    try {
      const allUsers = await db.query.users.findMany();
      const totalStudents = allUsers.filter(u => u.role === "student").length;
      const allExams = await db.query.exams.findMany();
      const totalExams = allExams.length;
      const totalPayments = await db.query.payments.findMany();
      const totalRevenue = totalPayments.reduce((sum, p) => sum + parseFloat(p.amount), 0);

      res.json({
        totalStudents,
        totalExams,
        totalRevenue,
        totalPayments: totalPayments.length,
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch analytics" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
