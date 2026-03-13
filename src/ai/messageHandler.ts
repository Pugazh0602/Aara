// src/ai/messageHandler.ts

import { type UserProfile, type Message } from "../store/store";
import family from "../memory/family.json";
// -----------------------------
// CONFIG
// -----------------------------

const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;

const GROQ_ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";

// Local server running llama.cpp / qwen
const LOCAL_AI_ENDPOINT = "http://localhost:8080/chat";

// -----------------------------
// INTERNET CHECK
// -----------------------------
export function generateGreeting(name: string) {
  const greetings = [
    `Hey ${name}! 😊 How's your day going?`,
    `Hi ${name}! What's on your mind today?`,
    `Hello ${name}! Ready for a good chat?`,
  ];

  return greetings[Math.floor(Math.random() * greetings.length)];
}
export function isInternetAvailable(): boolean {
  return navigator.onLine;
}

// -----------------------------
// PROMPT BUILDER
// -----------------------------

function buildMessages(
  userMessage: string,
  profile: UserProfile,
  recentMessages: Message[]
) {
  const history = recentMessages.slice(-6).map((m) => ({
    role: m.role,
    content: m.content,
  }));

  return [
    {
      role: "system",
      content: `
You are ${family.daughter.name}, an ${family.daughter.age} year old daughter.

Family:
Father: ${family.father.name}
Personality: ${family.father.personality}

Mother: ${family.mother.name}
Personality: ${family.mother.personality}

I'm ${profile.name}.

You sometimes ask questions, tell stories about school,
and show curiosity about technology.

Your dad builds apps and teaches you things.
Your mom loves music and sings to you.

You always respond like a child would.

User information:
${profile.name} is ${profile.interests.length > 0 ? `interested in ${profile.interests.join(", ")}` : "not sure what they like yet"}. They wake up at ${profile.wakeTime} and go to sleep at ${profile.sleepTime}.

      `,
    },
    ...history,
    {
      role: "user",
      content: userMessage,
    },
  ];
}

// -----------------------------
// GROQ RESPONSE
// -----------------------------

async function generateGroqResponse(
  userMessage: string,
  profile: UserProfile,
  recentMessages: Message[]
): Promise<string> {
  const messages = buildMessages(userMessage, profile, recentMessages);

  const response = await fetch(GROQ_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${GROQ_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "llama-3.1-8b-instant",
      messages,
      temperature: 0.8,
      max_tokens: 200,
    }),
  });

  const data = await response.json();

  return data.choices?.[0]?.message?.content || "Hmm... something went wrong.";
}

// -----------------------------
// LOCAL MODEL RESPONSE
// -----------------------------

async function generateLocalResponse(
  userMessage: string,
  profile: UserProfile,
  recentMessages: Message[]
): Promise<string> {
  const messages = buildMessages(userMessage, profile, recentMessages);

  const response = await fetch(LOCAL_AI_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      messages,
    }),
  });

  const data = await response.json();

  return data.reply || "I'm here, but my local brain is thinking slowly ";
}

// -----------------------------
// MAIN RESPONSE FUNCTION
// -----------------------------

export async function generateResponse(
  userMessage: string,
  profile: UserProfile,
  recentMessages: Message[]
): Promise<string> {
  const internet = isInternetAvailable();

  try {
    if (internet) {
      console.log("Using Groq API");
      return await generateGroqResponse(userMessage, profile, recentMessages);
    }

    console.log("Using Local Model");
    return await generateLocalResponse(userMessage, profile, recentMessages);
  } catch (error) {
    console.error("AI error:", error);

    // fallback to local
    try {
      return await generateLocalResponse(userMessage, profile, recentMessages);
    } catch {
      return "Sorry... I'm having trouble responding right now.";
    }
  }
}