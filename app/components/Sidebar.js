import Link from "next/link";

/**
 * The fixed sidebar from the design (design/snapledger-web.html, "the desktop
 * shell" spec): six destinations, one count badge, user pinned to the
 * bottom. Only Home and Review are built — the rest are inert placeholders
 * until their stories land, rendered as non-links rather than dead hrefs.
 *
 * `active` selects which destination is highlighted. `reviewCount` drives
 * the live badge — passed in by the layout via lib/receipts.js so this stays
 * a plain server component.
 */
export default function Sidebar({ active, reviewCount }) {
  const items = [
    { key: "home", label: "Home", href: "/", icon: IconHome },
    { key: "review", label: "Review", href: "/review", icon: IconReview, badge: reviewCount },
    { key: "receipts", label: "Receipts", icon: IconReceipts },
    { key: "transactions", label: "Transactions", icon: IconTransactions },
    { key: "clients", label: "Clients", icon: IconClients },
    { key: "settings", label: "Settings", icon: IconSettings },
  ];

  return (
    <nav className="sidebar" aria-label="Primary">
      <div className="sidebar-brand">
        <div className="sidebar-brand-mark">S</div>
        <div className="sidebar-brand-name">SnapLedger</div>
      </div>

      <div className="sidebar-nav">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = item.key === active;
          const className = `sidebar-link${isActive ? " sidebar-link-active" : ""}`;

          if (!item.href) {
            return (
              <span
                key={item.key}
                className={`${className} sidebar-link-disabled`}
                title="Not built yet"
              >
                <Icon />
                <span className="sidebar-link-label">{item.label}</span>
              </span>
            );
          }

          return (
            <Link key={item.key} href={item.href} className={className}>
              <Icon />
              <span className="sidebar-link-label">{item.label}</span>
              {typeof item.badge === "number" && item.badge > 0 && (
                <span className="sidebar-badge">{item.badge}</span>
              )}
            </Link>
          );
        })}
      </div>

      <div className="sidebar-user">
        <div className="sidebar-user-avatar">PR</div>
        <div className="sidebar-user-info">
          <div className="sidebar-user-name">Priya Raman</div>
          <div className="sidebar-user-email">priya@ramandesign.co.uk</div>
        </div>
      </div>
    </nav>
  );
}

function IconHome() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9.5 12 3l9 6.5V21H3z" />
    </svg>
  );
}

function IconReview() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

function IconReceipts() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v5h5" />
    </svg>
  );
}

function IconTransactions() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <path d="M2 10h20" />
    </svg>
  );
}

function IconClients() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
    </svg>
  );
}

function IconSettings() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06A1.65 1.65 0 0 0 15 19.4a1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6 1.65 1.65 0 0 0 10 3.09V3a2 2 0 1 1 4 0v.09A1.65 1.65 0 0 0 15 4.6a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9c.14.35.44.62.79.73" />
    </svg>
  );
}
