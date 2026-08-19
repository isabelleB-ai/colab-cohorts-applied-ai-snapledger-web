"use client";

import { useState } from "react";
import { formatAmount, formatShortDate } from "@/lib/receipts";
import ReceiptDetail from "./ReceiptDetail";

/**
 * IBB-16 — Review queue UI.
 *
 * State lives here, client-side only: there is no persistence layer or
 * FreeAgent integration to write through to yet (that's IBB-19/IBB-20), so
 * approve/correct/reject decisions are held in memory for the session and
 * reset on reload. That's a deliberate scope call for this story, not an
 * oversight — see the PR description.
 *
 * `decisions` maps receipt id -> { action: 'approved'|'corrected'|'rejected',
 * correctedFields, decidedAt }. Items are never removed from `initialQueue`,
 * so rejected items stay visible and revisitable (AC: retained, not
 * deleted).
 */
export default function ReviewQueue({ initialQueue, filedCount }) {
  const [decisions, setDecisions] = useState({});
  const [selectedId, setSelectedId] = useState(initialQueue[0]?.id ?? null);

  const pending = initialQueue.filter((r) => !decisions[r.id]);
  const decided = initialQueue.filter((r) => decisions[r.id]);
  const matchedPendingCount = pending.filter((r) => r.paymentMatch).length;

  const selected = initialQueue.find((r) => r.id === selectedId) ?? null;
  const selectedIndex = selected ? initialQueue.findIndex((r) => r.id === selected.id) : -1;

  function approve(id) {
    setDecisions((d) => ({ ...d, [id]: { action: "approved", correctedFields: null, decidedAt: Date.now() } }));
  }

  function reject(id) {
    setDecisions((d) => ({ ...d, [id]: { action: "rejected", correctedFields: null, decidedAt: Date.now() } }));
  }

  function correct(id, fields) {
    const normalized = {
      ...fields,
      total: Number(fields.total),
      vat: fields.vat === null || fields.vat === "" ? null : Number(fields.vat),
    };
    setDecisions((d) => ({ ...d, [id]: { action: "corrected", correctedFields: normalized, decidedAt: Date.now() } }));
  }

  function undo(id) {
    setDecisions((d) => {
      const next = { ...d };
      delete next[id];
      return next;
    });
  }

  function approveAllMatched() {
    setDecisions((d) => {
      const next = { ...d };
      for (const r of pending) {
        if (r.paymentMatch) {
          next[r.id] = { action: "approved", correctedFields: null, decidedAt: Date.now() };
        }
      }
      return next;
    });
  }

  const estimatedSeconds = pending.length * 25;

  return (
    <div className={`review-layout${selected ? " review-layout-detail-open" : ""}`}>
      <div className="review-topbar">
        <div className="review-topbar-titles">
          <div className="review-topbar-title">Review</div>
          <div className="review-topbar-subtitle">
            {pending.length === 0
              ? "All caught up"
              : `${pending.length} item${pending.length === 1 ? "" : "s"} · about ${estimatedSeconds}s`}
          </div>
        </div>
        {matchedPendingCount > 0 && (
          <button type="button" className="button button-outline" onClick={approveAllMatched}>
            Approve {matchedPendingCount} matched
          </button>
        )}
      </div>

      <div className="review-body">
        <div className="review-list" aria-label="Queue">
          <div className="review-list-heading">Waiting on you</div>

          {decided.length > 0 && (
            <div className="review-list-decided">
              {decided.map((r) => (
                <QueueRow
                  key={r.id}
                  receipt={r}
                  decision={decisions[r.id]}
                  selected={r.id === selectedId}
                  onSelect={() => setSelectedId(r.id)}
                />
              ))}
            </div>
          )}

          {pending.map((r) => (
            <QueueRow
              key={r.id}
              receipt={r}
              decision={null}
              selected={r.id === selectedId}
              onSelect={() => setSelectedId(r.id)}
            />
          ))}

          {pending.length === 0 && (
            <div className="review-list-empty">Nothing left to review this week.</div>
          )}

          <div className="review-list-footer">{filedCount} more filed without you this week</div>
        </div>

        <div className="review-detail-container">
          {selected ? (
            <ReceiptDetail
              receipt={selected}
              decision={decisions[selected.id] ?? null}
              position={selectedIndex + 1}
              total={initialQueue.length}
              onApprove={approve}
              onReject={reject}
              onCorrect={correct}
              onUndo={undo}
              onBack={() => setSelectedId(null)}
            />
          ) : (
            <div className="review-detail-empty">Select an item from the queue.</div>
          )}
        </div>
      </div>
    </div>
  );
}

function QueueRow({ receipt, decision, selected, onSelect }) {
  const isDone = Boolean(decision);
  const className = `queue-row${selected ? " queue-row-selected" : ""}${isDone ? " queue-row-done" : ""}`;
  const total = decision?.correctedFields?.total ?? receipt.total;
  const currency = decision?.correctedFields?.currency ?? receipt.currency;

  return (
    <button type="button" className={className} onClick={onSelect}>
      <div className="queue-row-top">
        <span className={`queue-row-merchant${isDone ? " queue-row-merchant-done" : ""}`}>
          {receipt.merchant}
        </span>
        <span className="queue-row-amount">{formatAmount({ ...receipt, total, currency })}</span>
      </div>
      <div className="queue-row-meta">
        {receipt.location} · {formatShortDate(receipt.date)} · {receipt.category}
      </div>
      <div className="queue-row-status">
        {isDone ? (
          <span className={`pill pill-${statusTone(decision.action)}`}>{statusLabel(decision.action)}</span>
        ) : (
          <>
            <span className={`pill pill-${receipt.paymentMatch ? "positive" : "neutral"}`}>
              {receipt.paymentMatch ? "Matched" : "Unmatched"}
            </span>
            <span className="queue-row-flag">{receipt.flag}</span>
          </>
        )}
      </div>
    </button>
  );
}

function statusLabel(action) {
  if (action === "approved") return "Approved";
  if (action === "corrected") return "Corrected";
  return "Rejected";
}

function statusTone(action) {
  if (action === "rejected") return "danger";
  return "positive";
}
