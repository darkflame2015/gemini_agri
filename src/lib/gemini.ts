
import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = process.env.GEMINI_API_KEY;

// In a real app, we might want to throw or handle this gracefully.
// For the prototype, we'll log a warning if missing.
if (!apiKey) {
  console.warn("GEMINI_API_KEY is not defined in environment variables.");
}

const genAI = new GoogleGenerativeAI(apiKey || "dummy-key");

// We'll use the flash model for speed and cost-effectiveness
export const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
