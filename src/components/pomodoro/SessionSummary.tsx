import { useEffect, type CSSProperties } from "react";
import { formatTime } from "@/lib/pomodoro";
import type { PomodoroMode } from "@/lib/pomodoro";

type SessionSummaryProps = {
  mode: PomodoroMode;
  progress: number;
  isOvertime: boolean;
  isRunning: boolean;
  isTreasureOpen: boolean;
  completedSessions: number;
  cycleProgress: number;
  recordedOvertimeMs: number;
  onTreasureOpen: () => void;
  onTreasureClose: () => void;
};

export function SessionSummary({
  mode,
  progress,
  isOvertime,
  isRunning,
  isTreasureOpen,
  completedSessions,
  cycleProgress,
  recordedOvertimeMs,
  onTreasureOpen,
  onTreasureClose,
}: SessionSummaryProps) {
  const isFocus = mode === "focus";
  const canOpenTreasure = isFocus && isOvertime;

  useEffect(() => {
    if (!isTreasureOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onTreasureClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isTreasureOpen, onTreasureClose]);

  return (
    <aside className="session-aside" id="rhythm">
      <div className="aside-heading">
        <span className="aside-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none">
            <path d="M12 3.5v2m0 13v2M3.5 12h2m13 0h2M6 6l1.4 1.4m9.2 9.2L18 18m0-12-1.4 1.4m-9.2 9.2L6 18" />
            <circle cx="12" cy="12" r="5" />
          </svg>
        </span>
        <div>
          <p className="aside-kicker">TODAY&apos;S RHYTHM</p>
          <h2>今日のリズム</h2>
        </div>
      </div>

      <div className="session-count">
        <span className="session-number">
          {String(completedSessions).padStart(2, "0")}
        </span>
        <span className="session-unit">
          セッション
          <br />
          完了
        </span>
      </div>

      <div className="recorded-overtime">
        <span>追加で記録した時間</span>
        <strong>+{formatTime(recordedOvertimeMs)}</strong>
      </div>

      <div className="cycle-progress">
        <div className="cycle-label">
          <span>次の長い休憩まで</span>
          <span>{cycleProgress} / 4</span>
        </div>
        <div
          className="cycle-dots"
          aria-label={`4回中 ${cycleProgress} 回完了`}
        >
          {[0, 1, 2, 3].map((dot) => (
            <span
              key={dot}
              className={`cycle-dot${dot < cycleProgress ? " is-done" : ""}`}
            >
              {dot < cycleProgress ? (
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="m4 8 2.5 2.5L12 5" />
                </svg>
              ) : null}
            </span>
          ))}
        </div>
      </div>

      <div className="aside-divider" />
      <section className="treasure-stage" id="treasure" aria-label="集中の宝箱">
        <p className="treasure-kicker">A LITTLE REWARD</p>
        <div
          className={`treasure-scene${isFocus && !isOvertime ? " is-charging" : ""}${isTreasureOpen ? " is-open" : ""}`}
          style={{ "--treasure-progress": isFocus ? progress : 0 } as CSSProperties}
        >
          <div className={`treasure-chest${isFocus && isRunning ? " is-active" : ""}${canOpenTreasure ? " is-ready" : ""}${isTreasureOpen ? " is-open" : ""}`} aria-hidden="true">
            <span className="treasure-glow" />
            <span className="chest-lid">
              <span className="chest-lid-band" />
            </span>
            <span className="chest-body">
              <span className="chest-band" />
              <span className="chest-lock">
                <span />
              </span>
            </span>
          </div>
        </div>
        <p className="treasure-caption" aria-live="polite">
          {canOpenTreasure
            ? isTreasureOpen
              ? "集中の時間、おつかれさま。"
              : "時間になりました。宝箱を開けよう。"
            : isFocus
              ? "集中するほど、光が満ちていく。"
              : "集中モードで宝箱があらわれます。"}
        </p>
        {canOpenTreasure && !isTreasureOpen ? (
          <button className="treasure-open-button" type="button" onClick={onTreasureOpen}>
            TAP TO OPEN!
          </button>
        ) : null}
      </section>

      {canOpenTreasure && isTreasureOpen ? (
        <div className="music-overlay" onClick={onTreasureClose}>
          <section
            className="music-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="music-card-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="music-card-close"
              type="button"
              aria-label="音楽カードを閉じる"
              onClick={onTreasureClose}
            >
              ×
            </button>
            <p className="music-card-kicker">YOUR FOCUS REWARD</p>
            <div className="music-art" aria-hidden="true">
              <span className="music-art-disc" />
              <span className="music-art-spark">✦</span>
            </div>
            <p className="music-card-label">A MOMENT TO UNWIND</p>
            <h3 id="music-card-title">集中のあとに聴く音楽</h3>
            <p className="music-card-description">Lo-fi beats · 穏やかなインストゥルメンタル</p>
            <a
              className="music-listen-link"
              href="https://music.youtube.com/search?q=lofi%20focus"
              target="_blank"
              rel="noreferrer"
            >
              音楽を探す <span aria-hidden="true">↗</span>
            </a>
          </section>
        </div>
      ) : null}
    </aside>
  );
}
