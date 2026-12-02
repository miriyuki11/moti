"use client";

import { IntroSection } from "./IntroSection";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";
import { TimerCard } from "./TimerCard";
import { usePomodoroTimer } from "@/hooks/usePomodoroTimer";

export function PomodoroApp() {
  const timer = usePomodoroTimer();

  return (
    <main className="app-shell">
      <SiteHeader completedSessions={timer.completedSessions} />
      <IntroSection />
      <TimerCard
        mode={timer.mode}
        durations={timer.durations}
        remainingMs={timer.remainingMs}
        overtimeMs={timer.overtimeMs}
        totalMs={timer.totalMs}
        progress={timer.progress}
        completedSessions={timer.completedSessions}
        cycleProgress={timer.cycleProgress}
        completionMessage={timer.completionMessage}
        rewardState={timer.rewardState}
        isRunning={timer.isRunning}
        isOvertime={timer.isOvertime}
        isOvertimeRunning={timer.isOvertimeRunning}
        onModeSelect={timer.selectMode}
        onDurationChange={timer.updateDuration}
        onToggle={timer.toggleTimer}
        onReset={timer.resetTimer}
        onOpenChest={timer.openChest}
        onStopOvertime={timer.stopOvertime}
        onResumeOvertime={timer.resumeOvertime}
      />
      <SiteFooter />
    </main>
  );
}
