"use client";

import {
  formatTime,
  MAX_TIMER_DURATION_MINUTES,
  POMODORO_MODES,
  type PomodoroMode,
} from "@/lib/pomodoro";
import { SessionSummary } from "./SessionSummary";

type TimerCardProps = {
  mode: PomodoroMode;
  durations: Record<PomodoroMode, number>;
  remainingMs: number;
  overtimeMs: number;
  isOvertime: boolean;
  totalMs: number;
  progress: number;
  completedSessions: number;
  cycleProgress: number;
  recordedOvertimeMs: number;
  completionMessage: string;
  rewardState: "locked" | "unlocked" | "opened";
  isRunning: boolean;
  isTreasureOpen: boolean;
  onModeSelect: (mode: PomodoroMode) => void;
  onDurationAdjust: (change: number) => void;
  onToggle: () => void;
  onReset: () => void;
  onTreasureOpen: () => void;
  onTreasureClose: () => void;
};

const MODE_OPTIONS: PomodoroMode[] = ["focus", "shortBreak", "longBreak"];

export function TimerCard({
  mode,
  durations,
  remainingMs,
  overtimeMs,
  isOvertime,
  totalMs,
  progress,
  completedSessions,
  cycleProgress,
  recordedOvertimeMs,
  completionMessage,
  rewardState,
  isRunning,
  isTreasureOpen,
  onModeSelect,
  onDurationAdjust,
  onToggle,
  onReset,
  onTreasureOpen,
  onTreasureClose,
}: TimerCardProps) {
  const isTimerRunning = isRunning || isOvertime;

  return (
    <section className="timer-card" aria-label="ポモドーロタイマー">
      <div className="timer-main">
        <div className="mode-tabs" role="group" aria-label="タイマーのモード">
          {MODE_OPTIONS.map((item) => (
            <button
              key={item}
              className={`mode-tab${mode === item ? " is-selected" : ""}`}
              type="button"
              aria-pressed={mode === item}
              disabled={isTimerRunning || rewardState === "unlocked"}
              onClick={() => onModeSelect(item)}
            >
              {POMODORO_MODES[item].label}
            </button>
          ))}
        </div>

        <div
          className={`timer-ring${mode !== "focus" ? " is-break" : ""}`}
          role="timer"
          aria-label={
            isOvertime
              ? `超過時間 ${formatTime(overtimeMs)}`
              : `${POMODORO_MODES[mode].label} 残り ${formatTime(remainingMs)}`
          }
          aria-live="off"
        >
          <svg className="ring-svg" viewBox="0 0 280 280" aria-hidden="true">
            <circle className="ring-track" cx="140" cy="140" r="126" />
            <circle
              className={`ring-progress${progress >= 0.75 ? " is-progress-red" : progress >= 0.5 ? " is-progress-yellow" : " is-progress-blue"}`}
              cx="140"
              cy="140"
              r="126"
              style={{
                strokeDasharray: `${2 * Math.PI * 126}`,
                strokeDashoffset: `${2 * Math.PI * 126 * (1 - progress)}`,
              }}
            />
          </svg>
          <div className="timer-readout">
            <button
              className="duration-adjust-button"
              type="button"
              aria-label="タイマーを1分増やす"
              title="1分増やす"
              disabled={isTimerRunning || durations[mode] >= MAX_TIMER_DURATION_MINUTES}
              onClick={() => onDurationAdjust(1)}
            >
              ↑
            </button>
            <span className={`timer-digits${isOvertime ? " is-overtime" : ""}`}>
              {isOvertime ? `+${formatTime(overtimeMs)}` : formatTime(remainingMs)}
            </span>
            <button
              className="duration-adjust-button"
              type="button"
              aria-label="タイマーを1分減らす"
              title="1分減らす"
              disabled={isTimerRunning || durations[mode] <= 1}
              onClick={() => onDurationAdjust(-1)}
            >
              ↓
            </button>
          </div>
          <span className="ring-decoration ring-decoration-one" />
          <span className="ring-decoration ring-decoration-two" />
        </div>

        <div className="timer-actions">
          <button
            className={`start-button${isOvertime ? " is-stopwatch" : ""}`}
            type="button"
            disabled={rewardState === "unlocked" && !isOvertime}
            onClick={onToggle}
          >
            {isOvertime ? (
              <>
                <svg viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M5.5 5.5h9v9h-9z" />
                </svg>
                追加時間を記録して終了
              </>
            ) : isRunning ? (
              <>
                <svg viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M6.5 4.5h2.8v11H6.5zm4.2 0h2.8v11h-2.8z" />
                </svg>
                一時停止
              </>
            ) : (
              <>
                <svg viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M6.6 4.4a.7.7 0 0 1 1.1-.6l8.1 5.5a.8.8 0 0 1 0 1.4l-8.1 5.5a.7.7 0 0 1-1.1-.6V4.4Z" />
                </svg>
                {remainingMs === totalMs
                  ? mode === "focus"
                    ? "集中をはじめる"
                    : `${POMODORO_MODES[mode].label}をはじめる`
                  : "つづける"}
              </>
            )}
          </button>
          <button
            className="reset-button"
            type="button"
            onClick={onReset}
            aria-label="タイマーをリセット"
          >
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M3.5 9a6.5 6.5 0 1 1 .8 4.3M3.5 4.5V9h4.6" />
            </svg>
          </button>
        </div>
        {isOvertime && (
          <p className="overtime-status" aria-live="polite">
            設定時間を超過しています
          </p>
        )}
        <p className="completion-message" aria-live="polite">
          {completionMessage || "気負わず、まずはひとつから。"}
        </p>
      </div>

      <SessionSummary
        mode={mode}
        progress={progress}
        isOvertime={isOvertime}
        isRunning={isTimerRunning}
        isTreasureOpen={isTreasureOpen}
        completedSessions={completedSessions}
        cycleProgress={cycleProgress}
        recordedOvertimeMs={recordedOvertimeMs}
        rewardState={rewardState}
        onTreasureOpen={onTreasureOpen}
        onTreasureClose={onTreasureClose}
      />
    </section>
  );
}
