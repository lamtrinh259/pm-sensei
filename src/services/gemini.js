import { GoogleGenerativeAI } from "@google/generative-ai";

// Ideally this comes from a secure backend or user input.
// For this prototype, we'll ask the user or default to a safe-fail.
// Check for env var first
let API_KEY = import.meta.env.VITE_GEMINI_API_KEY || "";

export const setApiKey = (key) => {
   API_KEY = key;
   sessionStorage.setItem('gemini_api_key', key);
};

export const getApiKey = () => {
   return API_KEY || sessionStorage.getItem('gemini_api_key');
}

const getGenAI = () => {
   const key = getApiKey();
   if (!key) throw new Error("API Key missing");
   return new GoogleGenerativeAI(key);
};

export const geminiService = {
   checkKey: () => !!getApiKey(),

   generateLessonContent: async (topic, moduleTitle) => {
      try {
         if (!getApiKey()) return mockContent(topic); // Fallback if no key

         const genAI = getGenAI();
         const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

         const prompt = `
            Create a comprehensive Product Management lesson about "${topic}" for the module "${moduleTitle}".

            Structure:
            1. **Introduction**: Hook the reader and define the concept clearly. (2 paragraphs)
            2. **Core Concept**: Explain the "Why" and "How" in depth. Use analogies if helpful. (3-4 paragraphs of detailed explanation)
            3. **Real-World Case Study**: A distinct section focusing on a specific tech company (e.g., Spotify, Netflix, Airbnb, Slack).
               - **Company**: [Name]
               - **Synopsis**: A short story (3-4 sentences) of how they applied this concept.
               - **Key Takeaway**: One specific lesson learned from this case.
            4. **Practical Takeaway**: Actionable advice for a new PM.

            Format: Markdown.
            Tone: Conversational, encouraging, professional but accessible.
            Length: Approximately 400-500 words.
        `;

         const result = await model.generateContent(prompt);
         return result.response.text();

      } catch (error) {
         console.error("Gemini Generation Error:", error);
         return mockContent(topic);
      }
   },

   generateQuiz: async (topic) => {
      try {
         if (!getApiKey()) return mockQuiz(topic);

         const genAI = getGenAI();
         const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

         const prompt = `
            Generate 3 multiple-choice questions for a PM lesson on "${topic}".
            Return clean JSON array format:
            [
                {
                    "question": "...",
                    "options": ["A", "B", "C", "D"],
                    "correctIndices": [0], // 0-based index
                    "explanation": "..."
                }
            ]
            Do not wrap in markdown code blocks. Just raw JSON.
        `;

         const result = await model.generateContent(prompt);
         const text = result.response.text().replace(/```json/g, '').replace(/```/g, '').trim();
         return JSON.parse(text);

      } catch (error) {
         console.error("Gemini Quiz Error:", error);
         return mockQuiz(topic);
      }
   },

   evaluateScenario: async (scenario, answer) => {
      try {
         if (!getApiKey()) return mockEvaluation();

         const genAI = getGenAI();
         const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

         const prompt = `
            You are a Senior Product Leader grading a junior PM's answer to a scenario challenge.

            Scenario: ${scenario}
            Candidate Answer: ${answer}

            Evaluate on 4 criteria (0-25 points each):
            1. Problem Understanding
            2. Structured Thinking
            3. Data-Driven Approach
            4. Stakeholder Consideration

            Return JSON:
            {
                "score": 0-100,
                "breakdown": {
                    "understanding": 0-25,
                    "structure": 0-25,
                    "data": 0-25,
                    "stakeholders": 0-25
                },
                "feedback": "Constructive feedback...",
                "suggestions": ["Tip 1", "Tip 2"]
            }
            Do not wrap in markdown code blocks. Just raw JSON.
        `;

         const result = await model.generateContent(prompt);
         const text = result.response.text().replace(/```json/g, '').replace(/```/g, '').trim();
         return JSON.parse(text);

      } catch (error) {
         console.error("Gemini Eval Error:", error);
         return mockEvaluation();
      }
   }
};

// Fallbacks for prototype without API Key
const mockContent = (topic) => `
# ${topic}

*Note: Add your Gemini API Key to see AI-generated content! Using offline mode.*

## Introduction
Product Management is fundamentally about solving problems for users in a way that works for the business. **${topic}** is a critical skill because it allows you to move from ambiguity to clarity. Without this, teams often build features that "work" technically but fail to deliver real value.

## Core Concept
For **${topic}**, it is essential to understand the "Why" before the "What". Many junior PMs jump straight to solutions. However, the best PMs spend a significant amount of time diagnosising the situation.

Think of it like a doctor. A doctor doesn't prescribe surgery the moment you walk in. They ask questions, run tests, and understand the root cause. similarly, ${topic} requires you to gather data, talk to users, and understand the constraints before making a decision.

This involves looking at both qualitative data (what users tell you) and quantitative data (what users actually do). Balancing these two inputs is the art of Product Management.

## Real-World Case Study: Netflix
**Company**: Netflix

**Synopsis**: When Netflix was transitioning from DVD to streaming, they faced a massive challenge in understanding user behavior. They used **${topic}** to realize that users valued convenience over the comprehensive library of DVDs. They ran AB tests to see if users would accept lower quality streams for instant gratification.

**Key Takeaway**: Sometimes, speed and convenience outweigh comprehensive scope.

## Practical Takeaway
Start small. Don't boil the ocean. Next time you face a decision, write down your hypothesis first, then look for one piece of data to support or refute it.
`;

const mockQuiz = () => [
   {
      question: "What is the most important first step?",
      options: ["Write code", "Understand the user problem", "Design the logo", "Hire a team"],
      correctIndices: [1],
      explanation: "Always start with the problem!"
   },
   {
      question: "Which metric matters most?",
      options: ["Vanity metrics", "Actionable metrics", "Total clicks", "Page views"],
      correctIndices: [1],
      explanation: "Actionable metrics help you make decisions."
   },
   {
      question: "Who owns the product vision?",
      options: ["Sales", "Engineering", "Product Manager", "Support"],
      correctIndices: [2],
      explanation: "The PM creates and aligns the team on the vision."
   }
];

const mockEvaluation = () => ({
   score: 80,
   breakdown: { understanding: 20, structure: 20, data: 20, stakeholders: 20 },
   feedback: "Great job! (Offline Mock Evaluation). To get real AI feedback, please enter an API Key.",
   suggestions: ["Use data more", "Talk to users"]
});
