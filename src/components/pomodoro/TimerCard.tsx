"use client";

import { useState } from "react";
import {
  formatTime,
  POMODORO_MODES,
  TIMER_DURATION_LIMITS,
  type PomodoroMode,
} from "@/lib/pomodoro";
import { SessionSummary } from "./SessionSummary";
import { TreasureChest } from "./TreasureChest";

type TimerCardProps = {
  mode: PomodoroMode;
  durations: Record<PomodoroMode, number>;
  remainingMs: number;
  overtimeMs: number;
  totalMs: number;
  progress: number;
  completedSessions: number;
  completionMessage: string;
  rewardState: "locked" | "unlocked" | "opened";
  isRunning: boolean;
  isOvertime: boolean;
  isOvertimeRunning: boolean;
  onModeSelect: (mode: PomodoroMode) => void;
  onDurationChange: (mode: PomodoroMode, duration: number) => void;
  onToggle: () => void;// 戻り値なし
  onReset: () => void;
  onOpenChest: () => void;
  onStopOvertime: () => void;
  onResumeOvertime: () => void;
};

const MODE_OPTIONS: PomodoroMode[] = ["focus", "break"];

export function TimerCard({
  mode,
  durations,
  remainingMs,
  overtimeMs,
  totalMs,
  progress,
  completedSessions,
  completionMessage,
  rewardState,
  isRunning,
  isOvertime,
  isOvertimeRunning,
  onModeSelect,
  onDurationChange,
  onToggle,
  onReset,
  onOpenChest,
  onStopOvertime,
  onResumeOvertime,
}: TimerCardProps) {
  const [isTreasureOpen, setIsTreasureOpen] = useState(false);
  const showChest = mode === "focus" || rewardState === "opened";

  const handleOpenChest = () => {
    onOpenChest();
    setIsTreasureOpen(true);
  };

  const handleCloseTreasure = () => {
    setIsTreasureOpen(false);
  };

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
              onClick={() => onModeSelect(item)}
            >
              {POMODORO_MODES[item].label}
            </button>
          ))}
        </div>

        <label className="duration-control">
          <span>{POMODORO_MODES[mode].label}時間</span>
          <input
            type="number"
            min={TIMER_DURATION_LIMITS.min}
            max={TIMER_DURATION_LIMITS.max}
            step={1}
            value={durations[mode]}
            disabled={isRunning || isOvertime || rewardState === "unlocked"}
            aria-label={`${POMODORO_MODES[mode].label}時間（分）`}
            onChange={(event) =>
              onDurationChange(mode, Number(event.currentTarget.value))
            }
          />
          <span>分</span>
        </label>

        <div
          className={`timer-ring${mode !== "focus" ? " is-break" : ""}`}
          role="timer"
          aria-label={
            isOvertime
              ? `${POMODORO_MODES[mode].label} 超過時間 ${formatTime(overtimeMs)}`
              : `${POMODORO_MODES[mode].label} 残り ${formatTime(remainingMs)}`
          }
          aria-live="off"
        >
          <svg className="ring-svg" viewBox="0 0 280 280" aria-hidden="true">
            <circle className="ring-track" cx="140" cy="140" r="126" />
            <circle
              className="ring-progress"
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
            <span className="timer-label">
              {isOvertime ? "OVERTIME" : isRunning ? "NOW IN" : "TAKE YOUR TIME"}
            </span>
            <span className={`timer-digits${isOvertime ? " is-overtime" : ""}`}>
              {isOvertime ? `+${formatTime(overtimeMs)}` : formatTime(remainingMs)}
            </span>
            {showChest && (
              <div className="treasure-area">
                {rewardState === "unlocked" ? (
                  <button
                    className="treasure-button is-unlocked"
                    type="button"
                    onClick={handleOpenChest}
                    aria-label="宝箱を開けて曲を聴く"
                  >
                    <TreasureChestIllustration isOpen={false} />
                    <span className="treasure-prompt">TAP TO OPEN!</span>
                  </button>
                ) : (
                  <>
                    <div
                      className={`treasure-illustration${progress >= 0.75 && rewardState === "locked" ? " is-charged" : ""}${rewardState === "opened" ? " is-open" : ""}`}
                      role="img"
                      aria-label={
                        rewardState === "opened" ? "開いた宝箱" : "鍵のかかった宝箱"
                      }
                    >
                      <TreasureChestIllustration
                        isOpen={rewardState === "opened"}
                      />
                    </div>
                    {rewardState === "opened" ? (
                      <button
                        className="treasure-button is-opened"
                        type="button"
                        onClick={() => setIsTreasureOpen(true)}
                        aria-label="宝箱をもう一度開く"
                      >
                        <span className="treasure-prompt">
                          CHEST OPENED · TAP TO REOPEN
                        </span>
                      </button>
                    ) : (
                      <span className="treasure-locked-label">集中して宝箱を開けよう</span>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
          <span className="ring-decoration ring-decoration-one" />
          <span className="ring-decoration ring-decoration-two" />
        </div>

        <div className="timer-actions">
          {isOvertime ? (
            <button
              className="start-button"
              type="button"
              onClick={isOvertimeRunning ? onStopOvertime : onResumeOvertime}
            >
              {isOvertimeRunning ? "タイマーを止める" : "超過計測を再開"}
            </button>
          ) : rewardState !== "unlocked" && (
            <button className="start-button" type="button" onClick={onToggle}>
              {isRunning ? (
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
          )}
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
            {isOvertimeRunning
              ? "設定時間を超過しています"
              : "超過時間を停止しました"}
          </p>
        )}
        <p className="completion-message" aria-live="polite">
          {completionMessage}
        </p>
      </div>

      <SessionSummary
        completedSessions={completedSessions}
      />

      <TreasureChest
        key={completedSessions}
        isOpen={isTreasureOpen}
        onClose={handleCloseTreasure}
      />
    </section>
  );
}

function TreasureChestIllustration({ isOpen }: { isOpen: boolean }) {
  return (
    <svg
      className="treasure-svg"
      viewBox="0 0 120 90"
      aria-hidden="true"
      focusable="false"
    >
      <ellipse className="treasure-shadow" cx="60" cy="78" rx="43" ry="6" />
      <path
        className="treasure-lid"
        d="M23 42V34c0-10 8-18 18-18h38c10 0 18 8 18 18v8H23Z"
      />
      <path className="treasure-base" d="M19 39h82v33a8 8 0 0 1-8 8H27a8 8 0 0 1-8-8V39Z" />
      <path className="treasure-trim" d="M19 42h82v7H19zm12 7h8v31h-8zm50 0h8v31h-8z" />
      {!isOpen && (
        <g className="treasure-lock">
          <path d="M53 42v-5a7 7 0 0 1 14 0v5" />
          <rect x="50" y="41" width="20" height="17" rx="4" />
          <circle cx="60" cy="48" r="1.5" />
        </g>
      )}
      {isOpen && <path className="treasure-glow" d="M48 30 60 7l12 23-12-8-12 8Z" />}
    </svg>
  );
}
