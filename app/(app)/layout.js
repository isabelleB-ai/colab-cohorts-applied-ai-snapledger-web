import Sidebar from "@/app/components/Sidebar";
import { getNeedsReview } from "@/lib/receipts";

/**
 * Shell for the real application screens (as opposed to the (site) group's
 * scaffold placeholder): sidebar + full-bleed content area, matching "the
 * desktop shell" fixed across all five design screens. Only /review lives
 * under here today; future screens (Receipts, Transactions, …) reuse it.
 *
 * `active` highlighting is per-route rather than derived from usePathname,
 * so this can stay a server component — each route under (app) should wrap
 * itself, or (simpler, once there's more than one route) this file can grow
 * a nested layout per segment. Revisit when the next (app) screen lands.
 */
export default function AppShellLayout({ children }) {
  const reviewCount = getNeedsReview().length;

  return (
    <div className="app-shell">
      <Sidebar active="review" reviewCount={reviewCount} />
      <div className="app-shell-main">{children}</div>
    </div>
  );
}
