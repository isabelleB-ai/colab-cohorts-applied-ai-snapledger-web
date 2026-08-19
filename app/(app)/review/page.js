import { getNeedsReview, getFiled } from "@/lib/receipts";
import ReviewQueue from "./ReviewQueue";

/**
 * IBB-16 — Review queue UI (approve/correct/reject actions).
 * Server component: reads seed data through lib/receipts.js (per CLAUDE.md
 * rule 4) and hands it to the client component that owns the interactive
 * approve/correct/reject state.
 */
export default function ReviewPage() {
  const queue = getNeedsReview();
  const filedCount = getFiled().length;

  return <ReviewQueue initialQueue={queue} filedCount={filedCount} />;
}
