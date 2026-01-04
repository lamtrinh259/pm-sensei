import { GoogleGenerativeAI } from "@google/generative-ai";

// Ideally this comes from a secure backend or user input.
// For this prototype, we'll ask the user or default to a safe-fail.
// Check for env var first
let API_KEY = import.meta.env.VITE_GEMINI_API_KEY || "";

export const setApiKey = (key) => {
   console.log("[PM Sensei] setApiKey called with key:", key ? "***" + key.slice(-4) : "empty");
   API_KEY = key;
   sessionStorage.setItem('gemini_api_key', key);
};

export const getApiKey = () => {
   const key = API_KEY || sessionStorage.getItem('gemini_api_key');
   // console.log("[PM Sensei] getApiKey returning:", key ? "***" + key.slice(-4) : "empty");
   return key;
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
         const key = getApiKey();
         console.log("[PM Sensei] generateLessonContent called. API Key found:", !!key);

         if (!key) {
            console.log("[PM Sensei] No API Key, returning mock content.");
            return mockContent(topic);
         }

         console.log("[PM Sensei] Calling Gemini API for:", topic);
         const genAI = getGenAI();
         const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });

         const prompt = `
            Create a comprehensive Product Management lesson about "${topic}" for the module "${moduleTitle}".

            Structure:
            1. **Introduction**: Hook the reader and define the concept clearly. (2 paragraphs)
            2. **Core Concept**: Explain the "Why" and "How" in depth. Use analogies if helpful. (3-4 paragraphs of detailed explanation)
            3. **Real-World Case Study**: A detailed, self-contained story that a beginner can understand without prior industry knowledge.
               - IMPORTANT: Choose a DIFFERENT company each time. Rotate between: Netflix, Airbnb, Spotify, Uber, Stripe, Notion, Figma, Duolingo, Canva, Shopify, Zoom, Pinterest, Dropbox, Square, Twitch.
               - **Company**: [Name]
               - **Background**: 2-3 sentences explaining what the company does and the context/challenge they faced (assume reader knows nothing about the company)
               - **The Situation**: Describe the specific problem or opportunity in detail (3-4 sentences)
               - **How They Applied ${topic}**: Explain step-by-step what they did, why they did it, and what happened (4-5 sentences with concrete details)
               - **The Outcome**: What were the results? Include specific metrics or observable changes if possible (2-3 sentences)
               - **Key Takeaway**: One actionable lesson a junior PM can apply to their own work
            4. **Practical Takeaway**: Actionable advice for a new PM.

            Format: Markdown.
            Tone: Conversational, encouraging, professional but accessible. Assume the reader is a complete beginner.
            Length: Approximately 600-700 words total (with the expanded case study being 250-300 words).
        `;

         const result = await model.generateContent(prompt);
         console.log("[PM Sensei] Gemini API response received.");
         return result.response.text();

      } catch (error) {
         console.error("[PM Sensei] Gemini Generation Error:", error);
         return mockContent(topic);
      }
   },

   generateQuiz: async (topic) => {
      try {
         if (!getApiKey()) return mockQuiz(topic);

         const genAI = getGenAI();
         const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });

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
         const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });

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

const MOCK_LESSONS = {
   "Introduction to User-Centered Thinking": `
# Introduction to User-Centered Thinking

*Note: You are viewing high-quality offline content.*

## Introduction
User-Centered Thinking is the foundation of modern product management. It means shifting your focus from "what can we build?" to "what does the user need?". It sounds simple, but in practice, teams often get distracted by new technologies or competitor features.

## Core Concept
At its heart, User-Centered Thinking is about **empathy**. It requires you to step out of your own shoes and into your user's.
Many PMs make the mistake of thinking *they* are the user. But unless you are building a product for Product Managers, you likely aren't!

To practice this, you must constantly ask: "What problem is this solving for the user?" rather than "How cool is this feature?".

## Real-World Case Study: Apple
**Company**: Apple

**Synopsis**: When developing the iPod, Apple didn't just focus on storage size. They focused on the user's desire to "have 1,000 songs in their pocket". They obsessed over the click-wheel interface because it allowed users to navigate those songs without looking.

**Key Takeaway**: Technology (storage) is just an enabler; the value is the user experience (music in your pocket).

## Practical Takeaway
Next time you write a feature requirement, start the sentence with "As a [user type], I want to [action], so that [benefit]". If you can't clearly articulate the benefit, you might not be thinking user-first.
  `,
   "User Research Methods": `
# User Research Methods

*Note: You are viewing high-quality offline content.*

## Introduction
You can't build what you don't understand. User Research is the toolkit PMs use to gather evidence. There is no "one size fits all" method; the skill lies in choosing the right tool for the question you have.

## Core Concept
Research generally falls into two buckets: **Qualitative** (Why?) and **Quantitative** (What?).
*   **Qualitative**: Interviews, usability testing. Great for understanding motivations and feelings.
*   **Quantitative**: Analytics, surveys, A/B tests. Great for measuring scale and behavior patterns.

The best insights come from combining both. Validating a "Why" from an interview with the "What" from your data.

## Real-World Case Study: Spotify
**Company**: Spotify

**Synopsis**: Spotify uses data to see *what* you listen to, but they use user research to understand *how* you feel about discovery. The "Discover Weekly" feature was born from understanding the user's desire for effortless exploration, validated by data showing high retention on personalized playlists.

**Key Takeaway**: Data tells you what is happening; research tells you why.

## Practical Takeaway
Don't hide behind dashboards. Commit to talking to at least one user every week.
  `,
   "Creating User Personas": `
# Creating User Personas

*Note: You are viewing high-quality offline content.*

## Introduction
A Persona is not a fictional character you write for a creative writing class. It is a tool for communication. It helps your engineering and design teams align on exactly *who* they are building for, so you don't build a product that tries to please everyone but pleases anyone.

## Core Concept
A good persona contains:
1.  **Goals**: What are they trying to achieve?
2.  **Frustrations**: What is blocking them right now?
3.  **Behaviors**: How do they currently solve this problem?

Avoid unnecessary fluff like "They like pizza". specificy demographic data only if it is relevant to the product usage.

## Real-World Case Study: Mailchimp
**Company**: Mailchimp

**Synopsis**: Mailchimp famously created personas like "Freddie" to represent their small business users. By visualizing these personas in the office, developers could ask "Would Freddie understand this button?". It shifted the conversation from abstract code to human application.

**Key Takeaway**: Personas are decision-making tools, not wall art.

## Practical Takeaway
Create a "Proto-Persona" for your product today based on your current assumptions, then go interview 5 users to validate or break it.
  `,
   "What is a Good Problem Statement?": `
# What is a Good Problem Statement?

*Note: You are viewing high-quality offline content.*

## Introduction
"A problem well stated is a problem half-solved." - Charles Kettering.
Most bad products start with a bad problem statement. If you define the problem vaguely ("Users are churning"), you will get vague solutions ("Send more emails?").

## Core Concept
A robust problem statement follows the **4 Ws**:
1.  **Who** is having the problem?
2.  **What** is the problem?
3.  **Where/When** does it happen?
4.  **Why** does it matter (Impact)?

Bad: "Sales are down."
Good: "New e-commerce customers (Who) are abandoning their carts (What) at the payment step (Where) because they are forced to create an account, resulting in a 20% revenue drop (Why)."

## Real-World Case Study: Uber
**Company**: Uber

**Synopsis**: Uber didn't start by saying "We want to build an app". They started with the problem: "People in San Francisco cannot reliably get a taxi on a rainy night". The solution (on-demand black cars) came directly from that specific pain point.

**Key Takeaway**: Fall in love with the problem, not the solution.

## Practical Takeaway
Review your current project's ticket or PRD. Does it have a clear problem statement? If not, rewrite it using the 4 Ws.
  `,
   "Root Cause Analysis": `
# Root Cause Analysis

*Note: You are viewing high-quality offline content.*

## Introduction
When things break, our instinct is to patch them. But patching symptoms doesn't cure the disease. Root Cause Analysis (RCA) is the investigative process of finding the underlying reason a problem exists so you can fix it forever.

## Core Concept
The most popular tool for RCA is the **5 Whys**.
Problem: The server crashed.
1.  **Why?** It ran out of memory.
2.  **Why?** A memory leak in the image processor.
3.  **Why?** We implemented a new library without testing.
4.  **Why?** We don't have a staging environment for image rendering.
5.  **Why?** It wasn't budgeted for. (Root Cause: Process/Resource issue).

## Real-World Case Study: Toyota
**Company**: Toyota

**Synopsis**: The "5 Whys" method was actually developed by Taiichi Ohno at Toyota. It allowed them to move from blaming assembly line workers for errors to fixing the system design that allowed errors to happen in the first place.

**Key Takeaway**: Blame processes, not people.

## Practical Takeaway
Next time a bug appears, ask "Why" 5 times before you write a line of code to fix it.
  `,
   "RICE Framework": `
# RICE Framework

*Note: You are viewing high-quality offline content.*

## Introduction
Prioritization is the hardest part of the job. Everyone thinks their feature is the most important. The RICE framework gives you a math-based scoring system to make objective decisions, removing emotion from the room.

## Core Concept
RICE stands for:
*   **Reach**: How many people will this impact? (e.g., 1000 users)
*   **Impact**: How much will it help them? (e.g., 3 = Massive, 1 = Low)
*   **Confidence**: How sure are we? (e.g., 100% = High, 50% = Low)
*   **Effort**: How many weeks will it take?

**Score = (R x I x C) / E**

## Real-World Case Study: Intercom
**Company**: Intercom

**Synopsis**: Intercom developed the RICE framework because they struggled to compare features like "Redesigning the logo" (Low impact, Low effort) vs "Building a new messenger" (High impact, High effort). RICE allowed them to visualize ROI (Return on Investment) per unit of effort.

**Key Takeaway**: Low effort features are not always better if the Impact is negligible.

## Practical Takeaway
Take your top 3 backlog items. Score them with RICE in a spreadsheet. Does the order surprise you?
  `,
   "Defining Success Metrics": `
# Defining Success Metrics

*Note: You are viewing high-quality offline content.*

## Introduction
"If you can't measure it, you can't improve it."
Launching a feature is not success. Solving a problem is success. Metrics are how we know if we actually solved the problem.

## Core Concept
Avoid **Vanity Metrics** (numbers that go up and to the right but mean nothing, like "Total Installs").
Focus on **Actionable Metrics**:
*   **Engagement**: DAU/MAU ratio.
*   **Retention**: Cohort analysis.
*   **Conversion**: Funnel percentage.

A good framework is Google's **HEART**: Happiness, Engagement, Adoption, Retention, Task Success.

## Real-World Case Study: Facebook
**Company**: Facebook

**Synopsis**: In its early days, Facebook didn't just track "Signups". They found a "Magic Metric": Users who added 7 friends in 10 days were likely to stay forever. They optimized their entire onboarding flow around this single retention driver.

**Key Takeaway**: Find the one metric that correlates with long-term value.

## Practical Takeaway
Identify one "Vanity Metric" in your current dashboard and replace it with a retention or engagement metric.
  `,
   "North Star Metrics": `
# North Star Metrics

*Note: You are viewing high-quality offline content.*

## Introduction
A North Star Metric (NSM) is the single metric that best captures the core value your product delivers to its customers. It keeps the entire company aligned in one direction.

## Core Concept
An NSM must meet three criteria:
1.  **Measures value**, not just revenue.
2.  **Represents the core strategy**.
3.  **Is a leading indicator** of success (ideally).

Examples:
*   Spotify: "Time spent listening" (Value = Enjoyment)
*   Airbnb: "Nights booked" (Value = Travel)
*   NOT Revenue. Revenue is a trailing indicator.

## Real-World Case Study: Zoom
**Company**: Zoom

**Synopsis**: Zoom's North Star isn't "Calls made". It's "Weekly Hosted Meetings". Why? Because hosting meetings drives the viral loop of inviting others, which drives growth, which drives value.

**Key Takeaway**: Revenue is a byproduct of value; measure the value first.

## Practical Takeaway
Draft a North Star Metric for your product. Does every team's work contribute to moving this number?
  `,
   "A/B Testing Basics": `
# A/B Testing Basics

*Note: You are viewing high-quality offline content.*

## Introduction
We are terrible at guessing what users want. A/B testing (Split Testing) allows us to stop arguing and let the data decide. It involves showing two versions of a product to different users to see which performs better.

## Core Concept
To run a valid A/B Test:
1.  **Hypothesis**: "Changing the button to red will increase clicks."
2.  **Randomization**: Users must be randomly assigned.
3.  **Significance**: You need enough data to be statistically sure it wasn't luck.

Don't test everything. Test high-impact decisions where you have uncertainty.

## Real-World Case Study: Google
**Company**: Google

**Synopsis**: Google is famous (or infamous) for testing 41 shades of blue for their link color. While it sounds extreme, that test resulted in an extra $200M in ad revenue. It proved that even minor visual cues drastically affect user behavior.

**Key Takeaway**: Small changes can compound into massive impact.

## Practical Takeaway
If you can't run code-based A/B tests, look into "Painted Door" tests—putting a button that says "Coming Soon" to measure intent before building.
   `
};

const mockContent = (topic) => {
   // Return specific mock if available, otherwise generic
   if (MOCK_LESSONS[topic]) return MOCK_LESSONS[topic];

   // Generic Fallback
   return `
# ${topic}

*Note: You are viewing offline content. Add an API Key for tailored AI lessons.*

## Introduction
Product Management is fundamentally about solving problems for users in a way that works for the business. **${topic}** is a critical skill because it allows you to move from ambiguity to clarity.

## Core Concept
For **${topic}**, it is essential to understand the "Why" before the "What". Many junior PMs jump straight to solutions. However, the best PMs spend a significant amount of time diagnosising the situation.

Think of it like a doctor. A doctor doesn't prescribe surgery the moment you walk in. They ask questions, run tests, and understand the root cause. similarly, ${topic} requires you to gather data, talk to users, and understand the constraints before making a decision.

## Real-World Case Study: Tech Giants
**Company**: Leading Tech Co

**Synopsis**: When huge tech companies face challenges, they prioritize rigorous thinking. For ${topic}, they would look at historical data and run experiments before committing resources.

**Key Takeaway**: Always validate assumptions.

## Practical Takeaway
Start small. Don't boil the ocean. Next time you face a decision, write down your hypothesis first.
   `;
};

const MOCK_QUIZZES = {
   "Introduction to User-Centered Thinking": [
      {
         question: "What is the primary focus of User-Centered Thinking?",
         options: ["Building advanced technology", "Solving user problems", "Beating competitors", "Maximizing revenue"],
         correctIndices: [1],
         explanation: "It shifts focus from 'what can we build' to 'what does the user need'."
      },
      {
         question: "Which question represents User-Centered Thinking?",
         options: ["How can we monetize this?", "Is this scalable?", "What problem does this solve for the user?", "Can we launch this by Tuesday?"],
         correctIndices: [2],
         explanation: "Always start with the user's problem."
      },
      {
         question: "In the Apple iPod case study, what was the real value?",
         options: ["5GB Storage", "The white headphones", "1,000 songs in your pocket", "FireWire connectivity"],
         correctIndices: [2],
         explanation: "The value was the experience (music portability), not just the specs."
      }
   ],
   "User Research Methods": [
      {
         question: "Qualitative research is best for answering which question?",
         options: ["How many?", "How often?", "Why?", "When?"],
         correctIndices: [2],
         explanation: "Qualitative research (interviews) helps understand motivations and 'Why'."
      },
      {
         question: "Which of these is a Quantitative method?",
         options: ["User Interview", "A/B Test", "Focus Group", "Card Sorting"],
         correctIndices: [1],
         explanation: "A/B tests provide numerical data on user behavior."
      },
      {
         question: "In the Spotify case study, what did data reveal?",
         options: ["Users hated music", "Users wanted to search more", "Users practiced high retention on personalized playlists", "Users preferred radio"],
         correctIndices: [2],
         explanation: "Data showed behavior (retention), which validated the need for Discover Weekly."
      }
   ],
   "Creating User Personas": [
      {
         question: "What is the main purpose of a User Persona?",
         options: ["To write a novel", "To align the team on who they are building for", "To make the office look nice", "To exclude users"],
         correctIndices: [1],
         explanation: "Personas are communication tools to create a shared understanding of the user."
      },
      {
         question: "Which of these is LEAST useful in a persona for a productivity app?",
         options: ["User's technical frustations", "User's daily workflow", "User's favorite pizza topping", "User's goal"],
         correctIndices: [2],
         explanation: "Demographic trivia is often distraction unless directly relevant."
      },
      {
         question: "In the Mailchimp example, who was 'Freddie'?",
         options: ["The CEO", "A chaotic persona", "A representative of their small business users", "The lead developer"],
         correctIndices: [2],
         explanation: "Freddie represented the customer, helping the team have user-centric conversations."
      }
   ],
   "RICE Framework": [
      {
         question: "What does the 'I' in RICE stand for?",
         options: ["Intelligence", "Impact", "Iteration", "Innovation"],
         correctIndices: [1],
         explanation: "Impact measures how much the feature will help the user."
      },
      {
         question: "If a feature has High Impact but requires Massive Effort, what should you do?",
         options: ["Build it immediately", "Ignore it", "Calculate the RICE score to compare ROI", "Guess"],
         correctIndices: [2],
         explanation: "RICE helps you visualize if the Impact justifies the Effort."
      },
      {
         question: "Why did Intercom develop RICE?",
         options: ["To make math hard", "To justify bad decisions", "To compare 'apples to oranges' features objectively", "To slow down development"],
         correctIndices: [2],
         explanation: "It helps compare disparate tasks like 'redesign logo' vs 'new feature'."
      }
   ]
};

const mockQuiz = (topic) => {
   if (MOCK_QUIZZES[topic]) return MOCK_QUIZZES[topic];

   return [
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
};

const mockEvaluation = () => ({
   score: 80,
   breakdown: { understanding: 20, structure: 20, data: 20, stakeholders: 20 },
   feedback: "Great job! (Offline Mock Evaluation). To get real AI feedback, please enter an API Key.",
   suggestions: ["Use data more", "Talk to users"]
});
