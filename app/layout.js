import "./globals.css";

/**
 * Root layout. Deliberately bare — each route group supplies its own chrome:
 * (site) keeps the original simple header + centered container for the
 * marketing-ish Home placeholder, (app) supplies the sidebar shell for the
 * real application screens (Review, and future ones). See
 * app/(site)/layout.js and app/(app)/layout.js.
 */
export const metadata = {
  title: "SnapLedger",
  description: "Receipts, filed while you work.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
