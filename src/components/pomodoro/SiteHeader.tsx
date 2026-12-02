type SiteHeaderProps = {
  completedSessions: number;
};

export function SiteHeader({ completedSessions }: SiteHeaderProps) {
  return (
    <header className="topbar">
      <div className="today-badge">
        <span className="today-dot" />
        今日の集中 <strong>{completedSessions}</strong> 回
      </div>
    </header>
  );
}
