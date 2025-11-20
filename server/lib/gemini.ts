import { GoogleGenAI } from "@google/genai";

if (!process.env.GEMINI_API_KEY) {
  throw new Error("GEMINI_API_KEY must be set");
}

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface MCQQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  difficulty: "easy" | "medium" | "hard";
}

export async function generateMCQs(params: {
  topics: string[];
  difficulty: "easy" | "medium" | "hard";
  numQuestions: number;
  context?: string;
}): Promise<MCQQuestion[]> {
  try {
    const systemPrompt = `You are an expert exam question generator. 
Generate ${params.numQuestions} multiple choice questions on the following topics: ${params.topics.join(", ")}.
Difficulty level: ${params.difficulty}.
${params.context ? `Context information:\n${params.context}` : ""}

Each question should have:
- A clear, unambiguous question
- 4 options (A, B, C, D)
- One correct answer
- A brief explanation of why the answer is correct

Respond with JSON in this format:
{
  "questions": [
    {
      "question": "Question text here?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": "Option B",
      "explanation": "Brief explanation",
      "difficulty": "${params.difficulty}"
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            questions: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  question: { type: "string" },
                  options: { type: "array", items: { type: "string" } },
                  correctAnswer: { type: "string" },
                  explanation: { type: "string" },
                  difficulty: { type: "string" },
                },
                required: ["question", "options", "correctAnswer", "explanation", "difficulty"],
              },
            },
          },
          required: ["questions"],
        },
      },
      contents: "Generate the questions as specified.",
    });

    const rawJson = response.text;
    if (rawJson) {
      const data = JSON.parse(rawJson);
      return data.questions;
    } else {
      throw new Error("Empty response from model");
    }
  } catch (error) {
    throw new Error(`Failed to generate MCQs: ${error}`);
  }
}

export async function generateEmbedding(text: string): Promise<number[]> {
  try {
    const response = await ai.models.embedContent({
      model: "text-embedding-004",
      contents: text,
    });

    if (!response.embeddings || !response.embeddings[0]?.values) {
      throw new Error("No embeddings returned from model");
    }

    return response.embeddings[0].values;
  } catch (error) {
    throw new Error(`Failed to generate embedding: ${error}`);
  }
}

export function chunkText(text: string, chunkSize: number = 500): string[] {
  const words = text.split(/\s+/);
  const chunks: string[] = [];
  
  for (let i = 0; i < words.length; i += chunkSize) {
    chunks.push(words.slice(i, i + chunkSize).join(" "));
  }
  
  return chunks;
}

export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) {
    throw new Error("Vectors must have the same length");
  }
  
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  
  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}
