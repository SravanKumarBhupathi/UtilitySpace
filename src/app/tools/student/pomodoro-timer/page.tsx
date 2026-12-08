"use client";

import { useState, useEffect, useRef } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Play,
  Pause,
  RotateCcw,
  SkipForward,
  Plus,
  Trash2,
  CheckCircle2,
  Circle,
  Volume2,
  VolumeX,
  Timer,
  Coffee,
  Flame,
} from "lucide-react";

type TimerMode = "focus" | "shortBreak" | "longBreak";

interface StudyTask {
  id: string;
  text: string;
  completed: boolean;
}

const PRESET_DURATIONS: Record<TimerMode, number> = {
  focus: 25,
  shortBreak: 5,
  longBreak: 15,
};

export default function PomodoroTimerPage() {
  const [mode, setMode] = useState<TimerMode>("focus");
  const [durations, setDurations] = useState<Record<TimerMode, number>>(PRESET_DURATIONS);
  const [secondsLeft, setSecondsLeft] = useState<number>(PRESET_DURATIONS.focus * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const [completedSessions, setCompletedSessions] = useState<number>(0);
  const [totalFocusMinutes, setTotalFocusMinutes] = useState<number>(0);

  const [tasks, setTasks] = useState<StudyTask[]>([
    { id: "1", text: "Review lecture notes & key formulas", completed: false },
    { id: "2", text: "Complete practice problem set", completed: false },
  ]);
  const [newTaskText, setNewTaskText] = useState("");

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Load persisted stats & tasks on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem("utilityspace_pomodoro_v1");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.completedSessions === "number") setCompletedSessions(parsed.completedSessions);
        if (typeof parsed.totalFocusMinutes === "number") setTotalFocusMinutes(parsed.totalFocusMinutes);
        if (Array.isArray(parsed.tasks)) setTasks(parsed.tasks);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  // Persist stats & tasks
  useEffect(() => {
    try {
      localStorage.setItem(
        "utilityspace_pomodoro_v1",
        JSON.stringify({ completedSessions, totalFocusMinutes, tasks })
      );
    } catch {
      // ignore storage errors
    }
  }, [completedSessions, totalFocusMinutes, tasks]);

  const playChime = () => {
    if (!soundEnabled || typeof window === "undefined") return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      [523.25, 659.25, 783.99].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.14);
        gain.gain.setValueAtTime(0.15, now + idx * 0.14);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.5);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.14);
        osc.stop(now + idx * 0.14 + 0.55);
      });
    } catch {
      // ignore Web Audio restrictions
    }
  };

  useEffect(() => {
    if (!isRunning) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }

    intervalRef.current = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          playChime();

          if (mode === "focus") {
            setCompletedSessions((s) => {
              const nextSessions = s + 1;
              const nextMode: TimerMode = nextSessions % 4 === 0 ? "longBreak" : "shortBreak";
              setMode(nextMode);
              setSecondsLeft(durations[nextMode] * 60);
              return nextSessions;
            });
            setTotalFocusMinutes((m) => m + durations.focus);
          } else {
            setMode("focus");
            setSecondsLeft(durations.focus * 60);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, mode, durations, soundEnabled]);

  const switchMode = (newMode: TimerMode) => {
    setIsRunning(false);
    setMode(newMode);
    setSecondsLeft(durations[newMode] * 60);
  };

  const applyPresetPack = (focusMin: number, shortMin: number, longMin: number) => {
    setIsRunning(false);
    const updated = { focus: focusMin, shortBreak: shortMin, longBreak: longMin };
    setDurations(updated);
    setSecondsLeft(updated[mode] * 60);
  };

  const handleDurationChange = (targetMode: TimerMode, val: string) => {
    const mins = Math.max(1, Math.min(120, parseInt(val, 10) || 1));
    const updated = { ...durations, [targetMode]: mins };
    setDurations(updated);
    if (targetMode === mode && !isRunning) {
      setSecondsLeft(mins * 60);
    }
  };

  const handleReset = () => {
    setIsRunning(false);
    setSecondsLeft(durations[mode] * 60);
  };

  const handleSkip = () => {
    setIsRunning(false);
    const nextMode: TimerMode = mode === "focus" ? "shortBreak" : "focus";
    setMode(nextMode);
    setSecondsLeft(durations[nextMode] * 60);
  };

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newTaskText.trim();
    if (!clean) return;
    setTasks((prev) => [...prev, { id: String(Date.now()), text: clean, completed: false }]);
    setNewTaskText("");
  };

  const toggleTask = (id: string) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)));
  };

  const deleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const totalModeSeconds = durations[mode] * 60;
  const progressPct = totalModeSeconds > 0 ? ((totalModeSeconds - secondsLeft) / totalModeSeconds) * 100 : 0;

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const formattedTime = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;

  const howToSteps = [
    "Choose a study preset (Classic 25/5 or Deep Study 50/10) or customize your own focus duration.",
    "Add your immediate study goals to the Study Task Checklist below.",
    "Press Start Focus and work distraction-free until the gentle chime signals your break.",
    "After 4 focus blocks, take a 15-minute Long Break to consolidate memory.",
  ];

  const faqs = [
    {
      question: "Why does the Pomodoro Technique work so well for studying?",
      answer:
        "Breaking long study marathons into 25- or 50-minute sprints reduces procrastination by making the starting commitment small, while scheduled breaks prevent mental fatigue and improve long-term memory retention.",
    },
    {
      question: "Should I use 25/5 or 50/10 intervals?",
      answer:
        "Use 25/5 when starting a difficult subject or fighting procrastination. Switch to 50/10 for deep problem-solving, coding, or full-length practice papers where longer unbroken concentration helps.",
    },
    {
      question: "Are my study tasks and session counts saved?",
      answer:
        "Yes, your checklist and completed session counts are saved locally in your browser's localStorage so refreshing the tab will not erase your study progress.",
    },
  ];

  return (
    <ToolLayout
      title="Pomodoro Study Timer & Session Planner"
      description="Stay laser-focused with customizable 25/5 or 50/10 study sprints, Web Audio chime alerts, task checklist, and local session tracking."
      category="Student"
      howToSteps={howToSteps}
      faqs={faqs}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Timer Main Card */}
        <div className="lg:col-span-7 p-6 md:p-8 bg-card rounded-2xl border border-border shadow-sm space-y-6">
          {/* Mode Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex p-1 rounded-xl bg-muted border border-border">
              <button
                type="button"
                onClick={() => switchMode("focus")}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  mode === "focus"
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-secondary-text hover:text-foreground"
                }`}
              >
                Focus
              </button>
              <button
                type="button"
                onClick={() => switchMode("shortBreak")}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  mode === "shortBreak"
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "text-secondary-text hover:text-foreground"
                }`}
              >
                Short Break
              </button>
              <button
                type="button"
                onClick={() => switchMode("longBreak")}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  mode === "longBreak"
                    ? "bg-sky-600 text-white shadow-sm"
                    : "text-secondary-text hover:text-foreground"
                }`}
              >
                Long Break
              </button>
            </div>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSoundEnabled((s) => !s)}
              className="h-8 text-xs text-secondary-text"
              title="Toggle completion chime"
            >
              {soundEnabled ? (
                <>
                  <Volume2 className="w-4 h-4 mr-1.5 text-primary" /> Sound On
                </>
              ) : (
                <>
                  <VolumeX className="w-4 h-4 mr-1.5" /> Muted
                </>
              )}
            </Button>
          </div>

          {/* Clock Display */}
          <div className="py-6 text-center space-y-4">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-secondary-text">
              {mode === "focus" ? (
                <>
                  <Timer className="w-4 h-4 text-primary" /> Deep Study Sprint
                </>
              ) : (
                <>
                  <Coffee className="w-4 h-4 text-emerald-500" /> Rest &amp; Recharge
                </>
              )}
            </div>

            <div className="font-mono text-6xl sm:text-7xl font-extrabold tracking-tight text-foreground">
              {formattedTime}
            </div>

            {/* Progress Bar */}
            <div className="w-full h-2.5 bg-muted rounded-full overflow-hidden max-w-md mx-auto">
              <div
                className={`h-full transition-all duration-500 ${
                  mode === "focus" ? "bg-primary" : "bg-emerald-500"
                }`}
                style={{ width: `${Math.min(100, Math.max(0, progressPct))}%` }}
              />
            </div>

            {/* Controls */}
            <div className="flex items-center justify-center gap-3 pt-2">
              <Button
                size="lg"
                onClick={() => setIsRunning((r) => !r)}
                className="px-8 font-bold shadow-sm"
              >
                {isRunning ? (
                  <>
                    <Pause className="w-4 h-4 mr-2" /> Pause
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 mr-2" /> Start
                  </>
                )}
              </Button>
              <Button variant="outline" size="lg" onClick={handleReset} title="Reset timer">
                <RotateCcw className="w-4 h-4" />
              </Button>
              <Button variant="outline" size="lg" onClick={handleSkip} title="Skip to next phase">
                <SkipForward className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Quick Study Presets & Custom Lengths */}
          <div className="pt-4 border-t border-border space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-secondary-text">Quick Study Presets:</span>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => applyPresetPack(25, 5, 15)}>
                  Classic 25 / 5
                </Button>
                <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => applyPresetPack(50, 10, 20)}>
                  Deep Work 50 / 10
                </Button>
                <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => applyPresetPack(45, 15, 25)}>
                  Exam Prep 45 / 15
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 text-xs">
              <div>
                <Label className="text-[11px] text-secondary-text mb-1 block">Focus (min)</Label>
                <Input
                  type="number"
                  min={1}
                  max={120}
                  value={durations.focus}
                  onChange={(e) => handleDurationChange("focus", e.target.value)}
                  className="h-8 font-mono text-xs"
                />
              </div>
              <div>
                <Label className="text-[11px] text-secondary-text mb-1 block">Short Break (min)</Label>
                <Input
                  type="number"
                  min={1}
                  max={60}
                  value={durations.shortBreak}
                  onChange={(e) => handleDurationChange("shortBreak", e.target.value)}
                  className="h-8 font-mono text-xs"
                />
              </div>
              <div>
                <Label className="text-[11px] text-secondary-text mb-1 block">Long Break (min)</Label>
                <Input
                  type="number"
                  min={1}
                  max={60}
                  value={durations.longBreak}
                  onChange={(e) => handleDurationChange("longBreak", e.target.value)}
                  className="h-8 font-mono text-xs"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Stats + Study Checklist */}
        <div className="lg:col-span-5 space-y-6">
          {/* Session Stats */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-card rounded-2xl border border-border shadow-sm">
              <div className="flex items-center gap-1.5 text-xs text-secondary-text mb-1">
                <Flame className="w-4 h-4 text-orange-500" /> Sprints Done
              </div>
              <div className="font-heading text-2xl font-extrabold text-foreground">
                {completedSessions}
              </div>
            </div>
            <div className="p-4 bg-card rounded-2xl border border-border shadow-sm">
              <div className="flex items-center gap-1.5 text-xs text-secondary-text mb-1">
                <Timer className="w-4 h-4 text-primary" /> Focused Time
              </div>
              <div className="font-heading text-2xl font-extrabold text-primary">
                {totalFocusMinutes} min
              </div>
            </div>
          </div>

          {/* Study Tasks */}
          <div className="p-6 bg-card rounded-2xl border border-border shadow-sm space-y-4">
            <h3 className="font-heading font-bold text-base text-foreground">
              Study Task Checklist
            </h3>

            <form onSubmit={addTask} className="flex gap-2">
              <Input
                type="text"
                placeholder="Add chapter, quiz, or topic..."
                value={newTaskText}
                onChange={(e) => setNewTaskText(e.target.value)}
                className="text-sm h-9"
              />
              <Button type="submit" size="sm" className="h-9 px-3">
                <Plus className="w-4 h-4" />
              </Button>
            </form>

            <div className="space-y-2 max-h-72 overflow-y-auto">
              {tasks.length === 0 ? (
                <p className="text-xs text-secondary-text text-center py-6">
                  No tasks yet. Add your top study goal above.
                </p>
              ) : (
                tasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-muted/40 border border-border text-sm"
                  >
                    <button
                      type="button"
                      onClick={() => toggleTask(task.id)}
                      className="flex items-center gap-2.5 text-left flex-1 min-w-0"
                    >
                      {task.completed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      ) : (
                        <Circle className="w-4 h-4 text-secondary-text shrink-0" />
                      )}
                      <span className={`truncate text-xs sm:text-sm ${task.completed ? "line-through text-secondary-text" : "text-foreground"}`}>
                        {task.text}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteTask(task.id)}
                      className="text-secondary-text hover:text-destructive p-1"
                      aria-label="Delete task"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
