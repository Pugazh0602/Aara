export type Message = {
  role: "user" | "assistant";
  content: string;
};

export type UserProfile = {
  name: string;
  interests: string[];
  wakeTime: string;
  sleepTime: string;
};