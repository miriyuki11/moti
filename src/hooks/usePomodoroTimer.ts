"use client";

import { useEffect, useState } from "react";
import {
  MAX_TIMER_DURATION_MINUTES,
  POMODORO_MODES,
  formatTime,
  type PomodoroMode,
} from "@/lib/pomodoro";

export function usePomodoroTimer() {
  const [mode, setMode] = useState<PomodoroMode>("focus");
  const [durations, setDurations] = useState<Record<PomodoroMode, number>>({
    focus: POMODORO_MODES.focus.duration,
    shortBreak: POMODORO_MODES.shortBreak.duration,
    longBreak: POMODORO_MODES.longBreak.duration,
  });
  const [remainingMs, setRemainingMs] = useState(
    POMODORO_MODES.focus.duration * 60_000,
  );
  const [endsAt, setEndsAt] = useState<number | null>(null);
  const [overtimeStartedAt, setOvertimeStartedAt] = useState<number | null>(null);
  const [overtimeMs, setOvertimeMs] = useState(0);
  const [recordedOvertimeMs, setRecordedOvertimeMs] = useState(0);
  const [completedSessions, setCompletedSessions] = useState(0);
  const [completionMessage, setCompletionMessage] = useState("");
  const [rewardState, setRewardState] = useState<
    "locked" | "unlocked" | "opened"
  >("locked");
  const [isTreasureOpen, setIsTreasureOpen] = useState(false);

  useEffect(() => {
    if (endsAt === null) return;

    const tick = () => {
      const nextRemaining = Math.max(0, endsAt - Date.now());
      setRemainingMs(nextRemaining);

      if (nextRemaining === 0) {
        setEndsAt(null);
        setOvertimeMs(0);
        if (mode === "focus") {
          setOvertimeStartedAt(endsAt);
          setCompletedSessions((current) => current + 1);
          setRewardState("unlocked");
          setCompletionMessage("集中セッション完了。宝箱を開けてひと息つきましょう。");
        } else {
          setOvertimeStartedAt(null);
          setMode("focus");
          setRemainingMs(durations.focus * 60_000);
          setCompletionMessage("休憩完了。次の集中を始めましょう。");
        }
      }
    };

    tick();
    const intervalId = window.setInterval(tick, 1000);
    return () => window.clearInterval(intervalId);
  }, [endsAt, mode, durations]);

  useEffect(() => {
    if (overtimeStartedAt === null) return;

    const tick = () => setOvertimeMs(Math.max(0, Date.now() - overtimeStartedAt));
    tick();
    const intervalId = window.setInterval(tick, 1000);
    return () => window.clearInterval(intervalId);
  }, [overtimeStartedAt]);

  const selectMode = (nextMode: PomodoroMode) => {
    setMode(nextMode);
    setRemainingMs(durations[nextMode] * 60_000);
    setEndsAt(null);
    setOvertimeStartedAt(null);
    setOvertimeMs(0);
    setIsTreasureOpen(false);
    setCompletionMessage("");
    setRewardState("locked");
  };

  const setModeDuration = (targetMode: PomodoroMode, minutes: number) => {
    const boundedMinutes = Math.min(
      MAX_TIMER_DURATION_MINUTES,
      Math.max(1, Math.trunc(minutes)),
    );
    setDurations((current) => ({ ...current, [targetMode]: boundedMinutes }));
    if (mode === targetMode) {
      setEndsAt(null);
      setRemainingMs(boundedMinutes * 60_000);
      setOvertimeStartedAt(null);
      setOvertimeMs(0);
    }
    setCompletionMessage("");
  };

  const adjustModeDuration = (change: number) => {
    setModeDuration(mode, durations[mode] + change);
  };

  const toggleTimer = () => {
    if (overtimeStartedAt !== null) {
      const elapsedOvertimeMs = Math.max(0, Date.now() - overtimeStartedAt);
      const nextRecordedOvertimeMs = recordedOvertimeMs + elapsedOvertimeMs;
      const nextMode = completedSessions % 4 === 0 ? "longBreak" : "shortBreak";
      setRecordedOvertimeMs(nextRecordedOvertimeMs);
      setOvertimeStartedAt(null);
      setOvertimeMs(0);
      setMode(nextMode);
      setRemainingMs(durations[nextMode] * 60_000);
      setCompletionMessage(
        `超過時間 ${formatTime(elapsedOvertimeMs)} を記録しました。累計 ${formatTime(nextRecordedOvertimeMs)}。`,
      );
      return;
    }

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
    setOvertimeMs(0);
    setIsTreasureOpen(false);
    setRemainingMs(durations[mode] * 60_000);
    setCompletionMessage("");
    setRewardState("locked");
  };

  const openTreasure = () => {
    if (rewardState === "unlocked") {
      if (overtimeStartedAt !== null) {
        const elapsedOvertimeMs = Math.max(0, Date.now() - overtimeStartedAt);
        setRecordedOvertimeMs((current) => current + elapsedOvertimeMs);
      }
      const nextMode = completedSessions % 4 === 0 ? "longBreak" : "shortBreak";
      setMode(nextMode);
      setRemainingMs(durations[nextMode] * 60_000);
      setOvertimeStartedAt(null);
      setOvertimeMs(0);
      setRewardState("opened");
      setCompletionMessage("集中セッション完了。少し休憩しましょう。");
    } else if (rewardState !== "opened") {
      return;
    }
    setIsTreasureOpen(true);
  };

  const closeTreasure = () => setIsTreasureOpen(false);
  const totalMs = durations[mode] * 60_000;

  return {
    mode,
    durations,
    remainingMs,
    overtimeMs,
    durationMinutes: durations[mode],
    isOvertime: overtimeStartedAt !== null,
    recordedOvertimeMs,
    totalMs,
    progress: 1 - remainingMs / totalMs,
    completedSessions,
    cycleProgress: completedSessions % 4,
    completionMessage,
    rewardState,
    isTreasureOpen,
    isRunning: endsAt !== null,
    selectMode,
    setModeDuration,
    adjustModeDuration,
    toggleTimer,
    resetTimer,
    openTreasure,
    closeTreasure,
  };
}
