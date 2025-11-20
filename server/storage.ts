import { 
  users,
  profiles,
  exams, 
  sections,
  questions,
  studentExamSessions,
  responses,
  payments,
  documents,
  documentChunks,
  chunkEmbeddings,
  proctorLogs,
  violations,
  certificates,
  notifications,
  type User, 
  type InsertUser,
  type Profile,
  type InsertProfile,
  type Exam,
  type InsertExam,
  type Section,
  type InsertSection,
  type Question,
  type InsertQuestion,
  type StudentExamSession,
  type InsertSession,
  type Response as ExamResponse,
  type InsertResponse,
  type Payment,
  type InsertPayment,
  type Document,
  type InsertDocument,
  type Violation,
  type InsertViolation,
  type Notification,
  type InsertNotification,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, sql } from "drizzle-orm";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, data: Partial<InsertUser>): Promise<void>;
  updateUserEmailVerification(id: number, verified: boolean): Promise<void>;
  
  createProfile(profile: InsertProfile): Promise<Profile>;
  getProfile(userId: number): Promise<Profile | undefined>;
  updateProfile(userId: number, profile: Partial<InsertProfile>): Promise<void>;
  
  createExam(exam: InsertExam, createdBy: number): Promise<Exam>;
  getExam(id: number): Promise<Exam | undefined>;
  getAllExams(): Promise<Exam[]>;
  updateExam(id: number, exam: Partial<InsertExam>): Promise<void>;
  deleteExam(id: number): Promise<void>;
  
  createSection(section: InsertSection): Promise<Section>;
  getSectionsByExam(examId: number): Promise<Section[]>;
  
  createQuestion(question: InsertQuestion): Promise<Question>;
  getQuestionsByExam(examId: number): Promise<Question[]>;
  getQuestionsBySection(sectionId: number): Promise<Question[]>;
  updateQuestion(id: number, question: Partial<InsertQuestion>): Promise<void>;
  deleteQuestion(id: number): Promise<void>;
  
  createSession(session: InsertSession): Promise<StudentExamSession>;
  getSession(id: number): Promise<StudentExamSession | undefined>;
  getSessionByToken(token: string): Promise<StudentExamSession | undefined>;
  updateSession(id: number, data: Partial<StudentExamSession>): Promise<void>;
  
  createResponse(response: InsertResponse): Promise<ExamResponse>;
  getResponsesBySession(sessionId: number): Promise<ExamResponse[]>;
  
  createPayment(payment: InsertPayment): Promise<Payment>;
  updatePayment(id: number, data: Partial<Payment>): Promise<void>;
  getPaymentsByStudent(studentId: number): Promise<Payment[]>;
  
  createDocument(doc: InsertDocument, uploadedBy: number): Promise<Document>;
  getAllDocuments(): Promise<Document[]>;
  
  createViolation(violation: InsertViolation): Promise<Violation>;
  getViolationsBySession(sessionId: number): Promise<Violation[]>;
  
  createNotification(notification: InsertNotification): Promise<Notification>;
  getNotificationsByUser(userId: number): Promise<Notification[]>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUser(id: number, data: Partial<InsertUser>): Promise<void> {
    await db.update(users).set(data).where(eq(users.id, id));
  }

  async updateUserEmailVerification(id: number, verified: boolean): Promise<void> {
    await db.update(users).set({ isEmailVerified: verified }).where(eq(users.id, id));
  }

  async createProfile(profile: InsertProfile): Promise<Profile> {
    const [newProfile] = await db.insert(profiles).values(profile).returning();
    return newProfile;
  }

  async getProfile(userId: number): Promise<Profile | undefined> {
    const [profile] = await db.select().from(profiles).where(eq(profiles.userId, userId));
    return profile || undefined;
  }

  async updateProfile(userId: number, profileData: Partial<InsertProfile>): Promise<void> {
    await db.update(profiles).set(profileData).where(eq(profiles.userId, userId));
  }

  async createExam(exam: InsertExam, createdBy: number): Promise<Exam> {
    const [newExam] = await db.insert(exams).values({ ...exam, createdBy }).returning();
    return newExam;
  }

  async getExam(id: number): Promise<Exam | undefined> {
    const [exam] = await db.select().from(exams).where(eq(exams.id, id));
    return exam || undefined;
  }

  async getAllExams(): Promise<Exam[]> {
    return db.select().from(exams).orderBy(desc(exams.createdAt));
  }

  async updateExam(id: number, exam: Partial<InsertExam>): Promise<void> {
    await db.update(exams).set(exam).where(eq(exams.id, id));
  }

  async deleteExam(id: number): Promise<void> {
    await db.delete(exams).where(eq(exams.id, id));
  }

  async createSection(section: InsertSection): Promise<Section> {
    const [newSection] = await db.insert(sections).values(section).returning();
    return newSection;
  }

  async getSectionsByExam(examId: number): Promise<Section[]> {
    return db.select().from(sections).where(eq(sections.examId, examId));
  }

  async createQuestion(question: InsertQuestion): Promise<Question> {
    const questionData: any = {
      ...question,
      options: question.options || [],
    };
    const [newQuestion] = await db.insert(questions).values(questionData).returning();
    return newQuestion;
  }

  async getQuestionsByExam(examId: number): Promise<Question[]> {
    return db.select().from(questions).where(eq(questions.examId, examId));
  }

  async getQuestionsBySection(sectionId: number): Promise<Question[]> {
    return db.select().from(questions).where(eq(questions.sectionId, sectionId));
  }

  async updateQuestion(id: number, question: Partial<InsertQuestion>): Promise<void> {
    const updateData: any = { ...question };
    if (updateData.options) {
      updateData.options = Array.isArray(updateData.options) ? updateData.options : [];
    }
    await db.update(questions).set(updateData).where(eq(questions.id, id));
  }

  async deleteQuestion(id: number): Promise<void> {
    await db.delete(questions).where(eq(questions.id, id));
  }

  async createSession(session: InsertSession): Promise<StudentExamSession> {
    const [newSession] = await db.insert(studentExamSessions).values(session).returning();
    return newSession;
  }

  async getSession(id: number): Promise<StudentExamSession | undefined> {
    const [session] = await db.select().from(studentExamSessions).where(eq(studentExamSessions.id, id));
    return session || undefined;
  }

  async getSessionByToken(token: string): Promise<StudentExamSession | undefined> {
    const [session] = await db.select().from(studentExamSessions).where(eq(studentExamSessions.examToken, token));
    return session || undefined;
  }

  async updateSession(id: number, data: Partial<StudentExamSession>): Promise<void> {
    await db.update(studentExamSessions).set(data).where(eq(studentExamSessions.id, id));
  }

  async createResponse(response: InsertResponse): Promise<ExamResponse> {
    const [newResponse] = await db.insert(responses).values(response).returning();
    return newResponse;
  }

  async getResponsesBySession(sessionId: number): Promise<ExamResponse[]> {
    return db.select().from(responses).where(eq(responses.sessionId, sessionId));
  }

  async createPayment(payment: InsertPayment): Promise<Payment> {
    const [newPayment] = await db.insert(payments).values(payment).returning();
    return newPayment;
  }

  async updatePayment(id: number, data: Partial<Payment>): Promise<void> {
    await db.update(payments).set(data).where(eq(payments.id, id));
  }

  async getPaymentsByStudent(studentId: number): Promise<Payment[]> {
    return db.select().from(payments).where(eq(payments.studentId, studentId));
  }

  async createDocument(doc: InsertDocument, uploadedBy: number): Promise<Document> {
    const [newDoc] = await db.insert(documents).values({ ...doc, uploadedBy }).returning();
    return newDoc;
  }

  async getAllDocuments(): Promise<Document[]> {
    return db.select().from(documents).orderBy(desc(documents.createdAt));
  }

  async createViolation(violation: InsertViolation): Promise<Violation> {
    const [newViolation] = await db.insert(violations).values(violation).returning();
    return newViolation;
  }

  async getViolationsBySession(sessionId: number): Promise<Violation[]> {
    return db.select().from(violations).where(eq(violations.sessionId, sessionId));
  }

  async createNotification(notification: InsertNotification): Promise<Notification> {
    const [newNotification] = await db.insert(notifications).values(notification).returning();
    return newNotification;
  }

  async getNotificationsByUser(userId: number): Promise<Notification[]> {
    return db.select().from(notifications).where(eq(notifications.userId, userId)).orderBy(desc(notifications.createdAt));
  }
}

export const storage = new DatabaseStorage();
