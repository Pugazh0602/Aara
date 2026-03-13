import { useState, useEffect } from "react";
import { getProfile } from "@/lib/store";
import OnboardingScreen from "@/components/OnboardingScreen";
import ChatScreen from "@/components/ChatScreen";

const Index = () => {
  const [ready, setReady] = useState(false);
  const [onboarded, setOnboarded] = useState(false);

  useEffect(() => {
    const profile = getProfile();
    setOnboarded(!!profile?.onboardingComplete);
    setReady(true);
  }, []);

  if (!ready) return null;

  if (!onboarded) {
    return <OnboardingScreen onComplete={() => setOnboarded(true)} />;
  }

  return <ChatScreen />;
};

export default Index;
