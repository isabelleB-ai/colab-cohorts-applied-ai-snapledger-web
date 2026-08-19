/**
 * Chrome for the (site) group — the original scaffold header, unchanged.
 * Home hasn't been rebuilt against the design yet (that's a separate story);
 * this just relocates the existing layout so it lives beside the page it
 * belongs to now that /review needs a different shell.
 */
export default function SiteLayout({ children }) {
  return (
    <>
      <header
        style={{
          borderBottom: "1px solid var(--border)",
          padding: "14px 0",
          marginBottom: "32px",
        }}
      >
        <div
          className="container"
          style={{
            display: "flex",
            alignItems: "baseline",
            justifyContent: "space-between",
          }}
        >
          <div style={{ fontWeight: 600, letterSpacing: "-0.01em" }}>
            SnapLedger
          </div>
          <div className="muted" style={{ fontSize: 13 }}>
            Priya Raman
          </div>
        </div>
      </header>
      <main className="container">{children}</main>
    </>
  );
}
