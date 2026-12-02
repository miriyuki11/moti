"use client";

import { useEffect, useState } from "react";
import {
  POMODORO_MODES,
  TIMER_DURATION_LIMITS,
  type PomodoroMode,
} from "@/lib/pomodoro";

export function usePomodoroTimer() {
  const [mode, setMode] = useState<PomodoroMode>("focus");
  const [durations, setDurations] = useState({
    focus: POMODORO_MODES.focus.duration,
    break: POMODORO_MODES.break.duration,
  });
  const [remainingMs, setRemainingMs] = useState(
    durations.focus * 60_000,
  );
  const [endsAt, setEndsAt] = useState<number | null>(null);
  const [overtimeStartedAt, setOvertimeStartedAt] = useState<number | null>(
    null,
  );
  const [isOvertime, setIsOvertime] = useState(false);
  const [overtimeMs, setOvertimeMs] = useState(0);
  const [completedSessions, setCompletedSessions] = useState(0);
  const [completionMessage, setCompletionMessage] = useState("");
  const [rewardState, setRewardState] = useState<
    "locked" | "unlocked" | "opened"
  >("locked");

  useEffect(() => {
    if (endsAt === null) return;

    const tick = () => {
      const nextRemaining = Math.max(0, endsAt - Date.now());
      setRemainingMs(nextRemaining);

      if (nextRemaining === 0) {
        setEndsAt(null);
        setOvertimeStartedAt(endsAt);
        setIsOvertime(true);
        setOvertimeMs(0);
        if (mode === "focus") {
          const nextCompletedSessions = completedSessions + 1;
          setCompletedSessions(nextCompletedSessions);
          setRewardState("unlocked");
          setCompletionMessage("集中セッション完了。宝箱を開けてひと息つきましょう。");
        } else {
          setCompletionMessage("休憩時間が終了しました。");
        }
      }
    };

    tick();
    const intervalId = window.setInterval(tick, 250);
    return () => window.clearInterval(intervalId);
  }, [endsAt, mode, completedSessions, durations.focus]);

  useEffect(() => {
    if (overtimeStartedAt === null) return;

    const tick = () => {
      setOvertimeMs(Math.max(0, Date.now() - overtimeStartedAt));
    };

    tick();
    const intervalId = window.setInterval(tick, 250);
    return () => window.clearInterval(intervalId);
  }, [overtimeStartedAt]);

  const selectMode = (nextMode: PomodoroMode) => {
    setMode(nextMode);
    setRemainingMs(durations[nextMode] * 60_000);
    setEndsAt(null);
    setOvertimeStartedAt(null);
    setIsOvertime(false);
    setOvertimeMs(0);
    setCompletionMessage("");
    setRewardState("locked");
  };

  const updateDuration = (targetMode: PomodoroMode, minutes: number) => {
    if (!Number.isFinite(minutes)) return;

    const nextDuration = Math.min(
      TIMER_DURATION_LIMITS.max,
      Math.max(TIMER_DURATION_LIMITS.min, Math.floor(minutes)),
    );
    setDurations((current) => ({ ...current, [targetMode]: nextDuration }));
    if (mode === targetMode) {
      setRemainingMs(nextDuration * 60_000);
      setEndsAt(null);
      setOvertimeStartedAt(null);
      setIsOvertime(false);
      setOvertimeMs(0);
      setCompletionMessage("");
    }
  };

  const toggleTimer = () => {
    if (endsAt !== null) {
      const nextRemaining = endsAt - Date.now();
      if (nextRemaining <= 0) return;
      setRemainingMs(nextRemaining);
      setEndsAt(null);
    } else {
      setEndsAt(Date.now() + remainingMs);
    }
    setCompletionMessage("");
  };

  const resetTimer = () => {
    setEndsAt(null);
    setOvertimeStartedAt(null);
    setIsOvertime(false);
    setOvertimeMs(0);
    setRemainingMs(durations[mode] * 60_000);
    setCompletionMessage("");
    setRewardState("locked");
  };

  const openChest = () => {
    if (rewardState !== "unlocked") return;

    setRewardState("opened");
    setMode("break");
    setOvertimeStartedAt(null);
    setIsOvertime(false);
    setOvertimeMs(0);
    setRemainingMs(durations.break * 60_000);
    setCompletionMessage("集中セッション完了。少し休憩しましょう。");
  };

  const stopOvertime = () => {
    setOvertimeStartedAt(null);
  };

  const resumeOvertime = () => {
    setOvertimeStartedAt(Date.now() - overtimeMs);
  };

  const totalMs = durations[mode] * 60_000;

  return {
    mode,
    durations,
    remainingMs,
    overtimeMs,
    totalMs,
    progress: 1 - remainingMs / totalMs,
    completedSessions,
    cycleProgress: completedSessions % 4,
    completionMessage,
    rewardState,
    isRunning: endsAt !== null,
    isOvertime,
    isOvertimeRunning: isOvertime && overtimeStartedAt !== null,
    selectMode,
    updateDuration,
    toggleTimer,
    resetTimer,
    openChest,
    stopOvertime,
    resumeOvertime,
  };
}
