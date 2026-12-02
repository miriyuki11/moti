"use client";

import { IntroSection } from "./IntroSection";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";
import { AppSidebar } from "./AppSidebar";
import { TimerCard } from "./TimerCard";
import { usePomodoroTimer } from "@/hooks/usePomodoroTimer";

export function PomodoroApp() {// main pomodoro app component
  const timer = usePomodoroTimer();

  return (
    <div className="workspace-layout">
      <AppSidebar />
      <main className="app-shell">
        <SiteHeader completedSessions={timer.completedSessions} />
        <IntroSection />
        <TimerCard
          mode={timer.mode}
          durations={timer.durations}
          remainingMs={timer.remainingMs}
          overtimeMs={timer.overtimeMs}
          isOvertime={timer.isOvertime}
          totalMs={timer.totalMs}
          progress={timer.progress}
          completedSessions={timer.completedSessions}
          cycleProgress={timer.cycleProgress}
          recordedOvertimeMs={timer.recordedOvertimeMs}
          completionMessage={timer.completionMessage}
          rewardState={timer.rewardState}
          isRunning={timer.isRunning}
          isTreasureOpen={timer.isTreasureOpen}
          onModeSelect={timer.selectMode}
          onDurationAdjust={timer.adjustModeDuration}
          onToggle={timer.toggleTimer}
          onReset={timer.resetTimer}
          onTreasureOpen={timer.openTreasure}
          onTreasureClose={timer.closeTreasure}
        />
        <SiteFooter />
      </main>
    </div>
  );
}
