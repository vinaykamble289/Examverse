import { sql } from "drizzle-orm";
import { 
  pgTable, 
  text, 
  varchar, 
  timestamp, 
  integer,
  boolean,
  decimal,
  jsonb,
  pgEnum,
  serial
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const userRoleEnum = pgEnum("user_role", [
  "super_admin",
  "admin",
  "examiner",
  "student",
  "proctor",
]);

export const examStatusEnum = pgEnum("exam_status", [
  "draft",
  "scheduled",
  "live",
  "completed",
  "cancelled",
]);

export const paymentStatusEnum = pgEnum("payment_status", [
  "pending",
  "success",
  "failed",
  "refunded",
]);

export const difficultyEnum = pgEnum("difficulty", ["easy", "medium", "hard"]);

export const violationTypeEnum = pgEnum("violation_type", [
  "tab_switch",
  "face_mismatch",
  "multiple_faces",
  "no_face_detected",
  "suspicious_activity",
]);

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  role: userRoleEnum("role").notNull().default("student"),
  isEmailVerified: boolean("is_email_verified").notNull().default(false),
  emailVerificationToken: text("email_verification_token"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const profiles = pgTable("profiles", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }).unique(),
  phone: text("phone"),
  dateOfBirth: text("date_of_birth"),
  gender: text("gender"),
  address: text("address"),
  city: text("city"),
  state: text("state"),
  zipCode: text("zip_code"),
  country: text("country").default("India"),
  institution: text("institution"),
  studentId: text("student_id"),
  department: text("department"),
  semester: text("semester"),
  profilePicture: text("profile_picture"),
  bio: text("bio"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const exams = pgTable("exams", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  duration: integer("duration").notNull(),
  totalMarks: integer("total_marks").notNull(),
  passingMarks: integer("passing_marks").notNull(),
  negativeMarking: decimal("negative_marking", { precision: 3, scale: 2 }).default("0"),
  instructions: text("instructions"),
  status: examStatusEnum("status").notNull().default("draft"),
  scheduledAt: timestamp("scheduled_at"),
  endsAt: timestamp("ends_at"),
  createdBy: integer("created_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const sections = pgTable("sections", {
  id: serial("id").primaryKey(),
  examId: integer("exam_id").notNull().references(() => exams.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description"),
  orderIndex: integer("order_index").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const questions = pgTable("questions", {
  id: serial("id").primaryKey(),
  sectionId: integer("section_id").references(() => sections.id, { onDelete: "cascade" }),
  examId: integer("exam_id").references(() => exams.id, { onDelete: "cascade" }),
  questionText: text("question_text").notNull(),
  options: jsonb("options").notNull().$type<string[]>(),
  correctAnswer: text("correct_answer").notNull(),
  explanation: text("explanation"),
  difficulty: difficultyEnum("difficulty").notNull().default("medium"),
  marks: integer("marks").notNull().default(1),
  orderIndex: integer("order_index").notNull().default(0),
  topics: text("topics").array(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const studentExamSessions = pgTable("student_exam_sessions", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").notNull().references(() => users.id),
  examId: integer("exam_id").notNull().references(() => exams.id),
  examToken: text("exam_token").notNull().unique(),
  startedAt: timestamp("started_at"),
  submittedAt: timestamp("submitted_at"),
  autoSubmitted: boolean("auto_submitted").default(false),
  score: integer("score"),
  totalMarks: integer("total_marks"),
  passed: boolean("passed"),
  violationScore: integer("violation_score").default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const responses = pgTable("responses", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id").notNull().references(() => studentExamSessions.id, { onDelete: "cascade" }),
  questionId: integer("question_id").notNull().references(() => questions.id),
  selectedAnswer: text("selected_answer"),
  isFlagged: boolean("is_flagged").default(false),
  isCorrect: boolean("is_correct"),
  marksObtained: integer("marks_obtained").default(0),
  answeredAt: timestamp("answered_at").defaultNow(),
});

export const payments = pgTable("payments", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").notNull().references(() => users.id),
  examId: integer("exam_id").notNull().references(() => exams.id),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  currency: text("currency").notNull().default("INR"),
  razorpayOrderId: text("razorpay_order_id"),
  razorpayPaymentId: text("razorpay_payment_id"),
  razorpaySignature: text("razorpay_signature"),
  status: paymentStatusEnum("status").notNull().default("pending"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const documents = pgTable("documents", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  content: text("content").notNull(),
  uploadedBy: integer("uploaded_by").notNull().references(() => users.id),
  topics: text("topics").array(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const documentChunks = pgTable("document_chunks", {
  id: serial("id").primaryKey(),
  documentId: integer("document_id").notNull().references(() => documents.id, { onDelete: "cascade" }),
  chunkText: text("chunk_text").notNull(),
  chunkIndex: integer("chunk_index").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const chunkEmbeddings = pgTable("chunk_embeddings", {
  id: serial("id").primaryKey(),
  chunkId: integer("chunk_id").notNull().references(() => documentChunks.id, { onDelete: "cascade" }),
  embedding: text("embedding").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const proctorLogs = pgTable("proctor_logs", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id").notNull().references(() => studentExamSessions.id, { onDelete: "cascade" }),
  eventType: text("event_type").notNull(),
  eventData: jsonb("event_data"),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
});

export const violations = pgTable("violations", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id").notNull().references(() => studentExamSessions.id, { onDelete: "cascade" }),
  violationType: violationTypeEnum("violation_type").notNull(),
  severity: integer("severity").notNull().default(1),
  description: text("description"),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
});

export const certificates = pgTable("certificates", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id").notNull().references(() => studentExamSessions.id),
  certificateId: text("certificate_id").notNull().unique(),
  pdfUrl: text("pdf_url"),
  issuedAt: timestamp("issued_at").notNull().defaultNow(),
});

export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  message: text("message").notNull(),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const usersRelations = relations(users, ({ one, many }) => ({
  profile: one(profiles, {
    fields: [users.id],
    references: [profiles.userId],
  }),
  createdExams: many(exams),
  sessions: many(studentExamSessions),
  payments: many(payments),
  documents: many(documents),
  notifications: many(notifications),
}));

export const profilesRelations = relations(profiles, ({ one }) => ({
  user: one(users, {
    fields: [profiles.userId],
    references: [users.id],
  }),
}));

export const examsRelations = relations(exams, ({ one, many }) => ({
  creator: one(users, {
    fields: [exams.createdBy],
    references: [users.id],
  }),
  sections: many(sections),
  questions: many(questions),
  sessions: many(studentExamSessions),
  payments: many(payments),
}));

export const sectionsRelations = relations(sections, ({ one, many }) => ({
  exam: one(exams, {
    fields: [sections.examId],
    references: [exams.id],
  }),
  questions: many(questions),
}));

export const questionsRelations = relations(questions, ({ one, many }) => ({
  section: one(sections, {
    fields: [questions.sectionId],
    references: [sections.id],
  }),
  exam: one(exams, {
    fields: [questions.examId],
    references: [exams.id],
  }),
  responses: many(responses),
}));

export const studentExamSessionsRelations = relations(studentExamSessions, ({ one, many }) => ({
  student: one(users, {
    fields: [studentExamSessions.studentId],
    references: [users.id],
  }),
  exam: one(exams, {
    fields: [studentExamSessions.examId],
    references: [exams.id],
  }),
  responses: many(responses),
  proctorLogs: many(proctorLogs),
  violations: many(violations),
  certificate: one(certificates),
}));

export const responsesRelations = relations(responses, ({ one }) => ({
  session: one(studentExamSessions, {
    fields: [responses.sessionId],
    references: [studentExamSessions.id],
  }),
  question: one(questions, {
    fields: [responses.questionId],
    references: [questions.id],
  }),
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  student: one(users, {
    fields: [payments.studentId],
    references: [users.id],
  }),
  exam: one(exams, {
    fields: [payments.examId],
    references: [exams.id],
  }),
}));

export const documentsRelations = relations(documents, ({ one, many }) => ({
  uploader: one(users, {
    fields: [documents.uploadedBy],
    references: [users.id],
  }),
  chunks: many(documentChunks),
}));

export const documentChunksRelations = relations(documentChunks, ({ one, many }) => ({
  document: one(documents, {
    fields: [documentChunks.documentId],
    references: [documents.id],
  }),
  embeddings: many(chunkEmbeddings),
}));

export const chunkEmbeddingsRelations = relations(chunkEmbeddings, ({ one }) => ({
  chunk: one(documentChunks, {
    fields: [chunkEmbeddings.chunkId],
    references: [documentChunks.id],
  }),
}));

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  isEmailVerified: true,
  emailVerificationToken: true,
});

export const insertProfileSchema = createInsertSchema(profiles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertExamSchema = z.object({
  title: z.string(),
  description: z.string().nullable().optional(),
  duration: z.number(),
  totalMarks: z.number(),
  passingMarks: z.number(),
  negativeMarking: z.string().optional().default("0"),
  instructions: z.string().nullable().optional(),
  status: z.enum(["draft", "scheduled", "live", "completed", "cancelled"]).default("draft"),
  scheduledAt: z.coerce.date().optional().nullable(),
  endsAt: z.coerce.date().optional().nullable(),
});

export const insertSectionSchema = createInsertSchema(sections).omit({
  id: true,
  createdAt: true,
});

export const insertQuestionSchema = createInsertSchema(questions).omit({
  id: true,
  createdAt: true,
});

export const insertSessionSchema = createInsertSchema(studentExamSessions).omit({
  id: true,
  createdAt: true,
  startedAt: true,
  submittedAt: true,
  score: true,
  passed: true,
});

export const insertResponseSchema = createInsertSchema(responses).omit({
  id: true,
  answeredAt: true,
  isCorrect: true,
  marksObtained: true,
});

export const insertPaymentSchema = createInsertSchema(payments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertDocumentSchema = createInsertSchema(documents).omit({
  id: true,
  createdAt: true,
  uploadedBy: true,
});

export const insertViolationSchema = createInsertSchema(violations).omit({
  id: true,
  timestamp: true,
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  createdAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertProfile = z.infer<typeof insertProfileSchema>;
export type Profile = typeof profiles.$inferSelect;

export type InsertExam = z.infer<typeof insertExamSchema>;
export type Exam = typeof exams.$inferSelect;

export type InsertSection = z.infer<typeof insertSectionSchema>;
export type Section = typeof sections.$inferSelect;

export type InsertQuestion = z.infer<typeof insertQuestionSchema>;
export type Question = typeof questions.$inferSelect;

export type InsertSession = z.infer<typeof insertSessionSchema>;
export type StudentExamSession = typeof studentExamSessions.$inferSelect;

export type InsertResponse = z.infer<typeof insertResponseSchema>;
export type Response = typeof responses.$inferSelect;

export type InsertPayment = z.infer<typeof insertPaymentSchema>;
export type Payment = typeof payments.$inferSelect;

export type InsertDocument = z.infer<typeof insertDocumentSchema>;
export type Document = typeof documents.$inferSelect;

export type InsertViolation = z.infer<typeof insertViolationSchema>;
export type Violation = typeof violations.$inferSelect;

export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type Notification = typeof notifications.$inferSelect;

export type Certificate = typeof certificates.$inferSelect;
export type ProctorLog = typeof proctorLogs.$inferSelect;
export type DocumentChunk = typeof documentChunks.$inferSelect;
export type ChunkEmbedding = typeof chunkEmbeddings.$inferSelect;
