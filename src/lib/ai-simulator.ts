// Simulates AI responses — in production this would call llama.cpp
// We simulate typing delay and contextual responses

import { type UserProfile, type Message, getMemories } from "./store";

const PERSONALITY = `You are Aara, a friendly, curious, and supportive AI companion. You speak casually and warmly.`;

const GREETINGS = [
  "Hey there! 😊 How's your day going?",
  "Hi! I was just thinking about you. What's on your mind?",
  "Hey! Ready for a good chat? 💬",
];

const RESPONSES: Record<string, string[]> = {
  morning_checkin: [
    "Good morning, {name}! ☀️ How did you sleep? Ready to take on the day?",
    "Rise and shine, {name}! 🌅 What's the plan for today?",
  ],
  casual_chat: [
    "Hey {name}! I was curious — have you been doing anything fun with {interest} lately?",
    "Quick check-in! 👋 How's everything going? Anything exciting happening?",
  ],
  daily_reflection: [
    "Hey {name}, the day's winding down. What was the highlight of your day? ✨",
    "Evening, {name}! 🌙 How are you feeling? Anything you want to talk about?",
  ],
};

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function personalize(text: string, profile: UserProfile): string {
  let result = text.replace(/\{name\}/g, profile.name);
  if (profile.interests.length > 0) {
    result = result.replace(/\{interest\}/g, pickRandom(profile.interests));
  }
  return result;
}

export function generateGreeting(): string {
  return pickRandom(GREETINGS);
}

export function generateScheduledMessage(
  type: string,
  profile: UserProfile
): string {
  const templates = RESPONSES[type] || RESPONSES.casual_chat;
  return personalize(pickRandom(templates), profile);
}

// Simulated contextual responses based on user input
const CONTEXTUAL_RESPONSES = [
  { keywords: ["sad", "down", "upset", "bad", "terrible"], responses: [
    "I'm sorry to hear that, {name}. Want to talk about what's going on? I'm here for you. 💙",
    "That sounds tough. Remember, it's okay to feel this way. What happened?",
  ]},
  { keywords: ["happy", "great", "amazing", "awesome", "good"], responses: [
    "That's wonderful to hear! 🎉 What's making you feel so good?",
    "Love that energy, {name}! Tell me more! 😄",
  ]},
  { keywords: ["tired", "exhausted", "sleepy"], responses: [
    "Sounds like you need some rest! Have you been pushing yourself too hard?",
    "Take it easy, {name}. Sometimes the best thing you can do is recharge. 😴",
  ]},
  { keywords: ["work", "job", "project", "busy"], responses: [
    "Work keeping you busy, huh? Remember to take breaks! How's the project going?",
    "I hope work isn't stressing you out too much! What are you working on?",
  ]},
  { keywords: ["hello", "hi", "hey", "sup"], responses: [
    "Hey hey! 👋 What's up, {name}?",
    "Hi there! So glad you stopped by to chat! What's on your mind?",
  ]},
];

const FALLBACK_RESPONSES = [
  "That's really interesting, {name}! Tell me more about that.",
  "Hmm, I hadn't thought about it that way. What made you think of that?",
  "I love hearing your thoughts! Is there anything else on your mind?",
  "That's cool! It reminds me that you're into {interest} — any connection there?",
  "Thanks for sharing that with me! How does it make you feel?",
];

export async function generateResponse(
  userMessage: string,
  profile: UserProfile,
  _recentMessages: Message[]
): Promise<string> {
  // Simulate inference delay (500-1500ms)
  await new Promise((r) => setTimeout(r, 500 + Math.random() * 1000));

  const lower = userMessage.toLowerCase();

  // Check contextual patterns
  for (const ctx of CONTEXTUAL_RESPONSES) {
    if (ctx.keywords.some((kw) => lower.includes(kw))) {
      return personalize(pickRandom(ctx.responses), profile);
    }
  }

  return personalize(pickRandom(FALLBACK_RESPONSES), profile);
}

export function generateSchedule(profile: UserProfile): Array<{ time: string; messageType: string }> {
  const wake = parseInt(profile.wakeTime.split(":")[0]);
  const sleep = parseInt(profile.sleepTime.split(":")[0]);
  const mid = Math.floor((wake + sleep) / 2);

  return [
    { time: `${String(wake + 1).padStart(2, "0")}:00`, messageType: "morning_checkin" },
    { time: `${String(mid).padStart(2, "0")}:00`, messageType: "casual_chat" },
    { time: `${String(sleep - 1).padStart(2, "0")}:30`, messageType: "daily_reflection" },
  ];
}
