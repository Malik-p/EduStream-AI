import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);

export const generateSyllabusAI = async (title, category) => {
  try {
    // Using the absolute most basic model string
    const model = genAI.getGenerativeModel({ model: "gemini-pro" }); 

    const prompt = `Create a 4-week syllabus for ${title} in ${category}.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    // THIS PART IS CRUCIAL:
    console.error("--- GEMINI SYSTEM ERROR ---");
    console.error("Status Code:", error.status);
    console.error("Error Message:", error.message);
    console.error("---------------------------");
    
    return "AI is temporarily unavailable.";
  }
};

// Add this to src/utils/geminiProvider.js

export const getAssignmentHintAI = async (
  assignmentTitle,
  assignmentDescription,
) => {
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  const prompt = `
    You are a helpful AI Study Buddy. A student is stuck on this assignment:
    Title: "${assignmentTitle}"
    Description: "${assignmentDescription}"

    Provide a 3-step hint to help them get started. 
    Do NOT give them the full code or the final answer. 
    Focus on the logic and the first steps they should take.
    Keep it encouraging and short (under 100 words).
  `;

  try {
    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch (error) {
    console.error("Gemini Hint Error:", error);
    return "I'm having trouble thinking right now. Try reviewing the course materials!";
  }
};
