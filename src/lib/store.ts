// Local state management for the AI companion app
// In production this would be SQLite — here we use localStorage as a stand-in

export interface UserProfile {
  name: string;
  interests: string[];
  wakeTime: string;
  sleepTime: string;
  conversationStyle: string;
  onboardingComplete: boolean;
}

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
}

export interface Memory {
  id: string;
  content: string;
  importance: number;
  createdAt: number;
}

export interface ScheduleItem {
  id: string;
  messageType: string;
  time: string;
}

const KEYS = {
  profile: "companion_profile",
  messages: "companion_messages",
  memories: "companion_memories",
  schedule: "companion_schedule",
};

export function getProfile(): UserProfile | null {
  const data = localStorage.getItem(KEYS.profile);
  return data ? JSON.parse(data) : null;
}

export function saveProfile(profile: UserProfile) {
  localStorage.setItem(KEYS.profile, JSON.stringify(profile));
}

export function getMessages(): Message[] {
  const data = localStorage.getItem(KEYS.messages);
  return data ? JSON.parse(data) : [];
}

export function saveMessage(msg: Message) {
  const msgs = getMessages();
  msgs.push(msg);
  localStorage.setItem(KEYS.messages, JSON.stringify(msgs));
}

export function getMemories(): Memory[] {
  const data = localStorage.getItem(KEYS.memories);
  return data ? JSON.parse(data) : [];
}

export function saveMemory(mem: Memory) {
  const mems = getMemories();
  mems.push(mem);
  localStorage.setItem(KEYS.memories, JSON.stringify(mems));
}

export function getSchedule(): ScheduleItem[] {
  const data = localStorage.getItem(KEYS.schedule);
  return data ? JSON.parse(data) : [];
}

export function saveSchedule(items: ScheduleItem[]) {
  localStorage.setItem(KEYS.schedule, JSON.stringify(items));
}

export function clearAll() {
  Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
}
