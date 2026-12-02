export function AppSidebar() {　// sidebar component
  return (
    <aside className="app-sidebar">
      <a className="sidebar-brand" href="#timer" aria-label="mori. タイマーへ">
        <span className="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 32 32" fill="none">
            <path d="M16 7c-1.5-3-4-3.5-6-3 1 2.5 3 4 6 4" />
            <path d="M16 8c1.4-3 4-4.2 6-4-1 2.8-3 4.4-6 5" />
            <path d="M16 9c-6.2 0-10 4-10 9.4C6 24 10 28 16 28s10-4 10-9.6C26 13 22.2 9 16 9Z" />
            <path d="M16 10c-.3 2.2-.3 3.9 0 5" />
          </svg>
        </span>
        <span>
          mori<span className="brand-period">.</span>
        </span>
      </a>

      <p className="sidebar-label">WORKSPACE</p>
      <nav className="sidebar-nav" aria-label="ページ内ナビゲーション">
        <a className="sidebar-link is-active" href="#timer" aria-current="location">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="13" r="8" />
            <path d="M12 9v4l2.5 1.5M9 2h6m-3 0v3" />
          </svg>
          <span>タイマー</span>
        </a>
        <a className="sidebar-link" href="#rhythm">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M4 19V5m0 14h16M8 15l3-4 3 2 5-7" />
            <circle cx="19" cy="6" r="1" />
          </svg>
          <span>今日のリズム</span>
        </a>
        <a className="sidebar-link" href="#treasure">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M12 3v2m0 14v2M3 12h2m14 0h2M5.6 5.6 7 7m10 10 1.4 1.4m0-12.8L17 7M7 17l-1.4 1.4" />
            <circle cx="12" cy="12" r="4" />
          </svg>
          <span>集中の宝箱</span>
        </a>
      </nav>

      <div className="sidebar-spacer" />
      <div className="sidebar-note">
        <span className="sidebar-note-mark" aria-hidden="true">✳</span>
        <p>自分のペースで、<br />ひとつずつ。</p>
      </div>
      <p className="sidebar-caption">MAKE ROOM TO FOCUS</p>
    </aside>
  );
}