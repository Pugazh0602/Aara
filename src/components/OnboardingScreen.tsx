import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { saveProfile, saveSchedule, type UserProfile } from "@/lib/store";
import { generateSchedule } from "@/lib/ai-simulator";
import { Sparkles, ArrowRight, Clock, Heart, MessageCircle } from "lucide-react";

const INTERESTS = ["Music", "Gaming", "Fitness", "Reading", "Cooking", "Travel", "Tech", "Art", "Nature", "Movies"];
const STYLES = [
  { id: "casual", label: "Casual & Fun", icon: "😄" },
  { id: "supportive", label: "Warm & Supportive", icon: "💙" },
  { id: "motivating", label: "Motivating & Direct", icon: "🔥" },
];

interface Props {
  onComplete: () => void;
}

export default function OnboardingScreen({ onComplete }: Props) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [wakeTime, setWakeTime] = useState("07:00");
  const [sleepTime, setSleepTime] = useState("23:00");
  const [style, setStyle] = useState("casual");

  const toggleInterest = (i: string) => {
    setSelectedInterests((prev) =>
      prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]
    );
  };

  const handleFinish = () => {
    const profile: UserProfile = {
      name,
      interests: selectedInterests,
      wakeTime,
      sleepTime,
      conversationStyle: style,
      onboardingComplete: true,
    };
    saveProfile(profile);

    const schedule = generateSchedule(profile);
    saveSchedule(
      schedule.map((s, i) => ({ id: String(i), ...s }))
    );

    onComplete();
  };

  const canNext = () => {
    if (step === 0) return name.trim().length > 0;
    if (step === 1) return selectedInterests.length > 0;
    return true;
  };

  const steps = [
    // Step 0: Name
    <motion.div key="name" className="flex flex-col items-center gap-6 px-6">
      <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
        <Sparkles className="w-8 h-8 text-primary" />
      </div>
      <div className="text-center">
        <h1 className="text-2xl font-bold font-display text-foreground">Hi, I'm Aara! ✨</h1>
        <p className="text-muted-foreground mt-2">Your personal AI companion. What should I call you?</p>
      </div>
      <Input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Your name"
        className="text-center text-lg h-12 rounded-full border-2 border-input focus:border-primary"
        autoFocus
      />
    </motion.div>,

    // Step 1: Interests
    <motion.div key="interests" className="flex flex-col items-center gap-6 px-6">
      <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center">
        <Heart className="w-8 h-8 text-accent" />
      </div>
      <div className="text-center">
        <h1 className="text-2xl font-bold font-display text-foreground">What do you love?</h1>
        <p className="text-muted-foreground mt-2">Pick a few interests so I know what to chat about!</p>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {INTERESTS.map((interest) => (
          <button
            key={interest}
            onClick={() => toggleInterest(interest)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
              selectedInterests.includes(interest)
                ? "bg-primary text-primary-foreground shadow-soft"
                : "bg-card text-foreground border border-border hover:border-primary/40"
            }`}
          >
            {interest}
          </button>
        ))}
      </div>
    </motion.div>,

    // Step 2: Schedule
    <motion.div key="schedule" className="flex flex-col items-center gap-6 px-6">
      <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center">
        <Clock className="w-8 h-8 text-secondary-foreground" />
      </div>
      <div className="text-center">
        <h1 className="text-2xl font-bold font-display text-foreground">Your schedule</h1>
        <p className="text-muted-foreground mt-2">When do you wake up and go to sleep?</p>
      </div>
      <div className="flex gap-6">
        <div className="flex flex-col items-center gap-2">
          <span className="text-sm text-muted-foreground font-medium">Wake up</span>
          <Input type="time" value={wakeTime} onChange={(e) => setWakeTime(e.target.value)} className="w-32 text-center rounded-xl h-11" />
        </div>
        <div className="flex flex-col items-center gap-2">
          <span className="text-sm text-muted-foreground font-medium">Sleep</span>
          <Input type="time" value={sleepTime} onChange={(e) => setSleepTime(e.target.value)} className="w-32 text-center rounded-xl h-11" />
        </div>
      </div>
    </motion.div>,

    // Step 3: Style
    <motion.div key="style" className="flex flex-col items-center gap-6 px-6">
      <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
        <MessageCircle className="w-8 h-8 text-primary" />
      </div>
      <div className="text-center">
        <h1 className="text-2xl font-bold font-display text-foreground">How should I talk?</h1>
        <p className="text-muted-foreground mt-2">Pick a conversation style you'd enjoy.</p>
      </div>
      <div className="flex flex-col gap-3 w-full">
        {STYLES.map((s) => (
          <button
            key={s.id}
            onClick={() => setStyle(s.id)}
            className={`flex items-center gap-3 px-5 py-4 rounded-2xl text-left transition-all ${
              style === s.id
                ? "bg-primary text-primary-foreground shadow-soft"
                : "bg-card text-foreground border border-border hover:border-primary/40"
            }`}
          >
            <span className="text-2xl">{s.icon}</span>
            <span className="font-semibold font-display">{s.label}</span>
          </button>
        ))}
      </div>
    </motion.div>,
  ];

  return (
    <div className="app-shell flex flex-col justify-between min-h-screen bg-background">
      {/* Progress dots */}
      <div className="flex justify-center gap-2 pt-12 pb-4">
        {steps.map((_, i) => (
          <div
            key={i}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              i === step ? "w-8 bg-primary" : i < step ? "w-4 bg-primary/40" : "w-4 bg-border"
            }`}
          />
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 flex items-center justify-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.3 }}
            className="w-full"
          >
            {steps[step]}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Navigation */}
      <div className="p-6 pb-10">
        <Button
          variant="companion"
          size="lg"
          className="w-full h-14 text-base"
          disabled={!canNext()}
          onClick={() => {
            if (step < steps.length - 1) setStep(step + 1);
            else handleFinish();
          }}
        >
          {step < steps.length - 1 ? (
            <>Continue <ArrowRight className="w-5 h-5 ml-1" /></>
          ) : (
            <>Let's go! <Sparkles className="w-5 h-5 ml-1" /></>
          )}
        </Button>
      </div>
    </div>
  );
}
