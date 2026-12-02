export type PomodoroMode = "focus" | "break";

export const POMODORO_MODES: Record<
  PomodoroMode,
  { label: string; duration: number }
> = {
  focus: { label: "集中", duration: 25 },
  break: { label: "休憩", duration: 5 },
};

export const TIMER_DURATION_LIMITS = { min: 1, max: 120 } as const;

export function formatTime(milliseconds: number) {
  const totalSeconds = Math.ceil(milliseconds / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}
