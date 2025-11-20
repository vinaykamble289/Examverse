import { db } from "./server/db.js";
import { questions } from "./shared/schema.js";
import { eq } from "drizzle-orm";

async function testQuestionAssignment() {
  try {
    console.log("=== Testing Question Assignment ===\n");
    
    // Get all questions
    const allQuestions = await db.select().from(questions);
    console.log(`Total questions in database: ${allQuestions.length}\n`);
    
    // Check questions assigned to exam 1
    const exam1Questions = allQuestions.filter(q => q.examId === 1);
    console.log(`Questions assigned to exam 1: ${exam1Questions.length}`);
    
    if (exam1Questions.length > 0) {
      console.log("\nAssigned questions:");
      exam1Questions.forEach((q, i) => {
        console.log(`${i + 1}. ID: ${q.id}, Text: ${q.questionText.substring(0, 50)}...`);
      });
    }
    
    // Check questions not assigned to any exam
    const unassignedQuestions = allQuestions.filter(q => !q.examId);
    console.log(`\nUnassigned questions: ${unassignedQuestions.length}`);
    
    if (unassignedQuestions.length > 0) {
      console.log("\nUnassigned questions:");
      unassignedQuestions.forEach((q, i) => {
        console.log(`${i + 1}. ID: ${q.id}, Text: ${q.questionText.substring(0, 50)}...`);
      });
    }
    
    process.exit(0);
  } catch (error) {
    console.error("Error:", error);
    process.exit(1);
  }
}

testQuestionAssignment();
