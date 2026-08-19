"use client";

import { useState } from "react";
import { formatAmount, formatShortDate } from "@/lib/receipts";

/**
 * Detail pane for one queue item: the document-ish header, editable fields,
 * a "why this stopped" panel, a lightweight audit trail, and the decision
 * bar (approve / correct / reject).
 *
 * "Correct" and the business-or-personal call are both, structurally, the
 * same thing — editing extracted data before confirming — so both funnel
 * into onCorrect(id, fields). The business/personal panel is just a
 * purpose-built shortcut for the one flag shape the design calls out (W3);
 * anything else gets the generic field-by-field form.
 */
export default function ReceiptDetail({
  receipt,
  decision,
  position,
  total,
  onApprove,
  onReject,
  onCorrect,
  onUndo,
  onBack,
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(() => fieldsFrom(receipt, decision));

  const current = decision?.correctedFields ?? fieldsFrom(receipt, null);
  const isDecided = Boolean(decision);
  const businessPersonalCall = isBusinessPersonalCall(receipt.flag) && !isDecided;

  function startEditing() {
    setDraft(fieldsFrom(receipt, decision));
    setEditing(true);
  }

  function saveCorrection(e) {
    e.preventDefault();
    onCorrect(receipt.id, draft);
    setEditing(false);
  }

  function decide(card) {
    onCorrect(receipt.id, { ...current, card });
  }

  return (
    <div className="detail-pane">
      <button type="button" className="detail-back" onClick={onBack}>
        ← Back to queue
      </button>

      <div className="detail-scroll">
        <div className="detail-header">
          <div className="detail-header-titles">
            {businessPersonalCall && (
              <span className="pill pill-warning">Needs your call</span>
            )}
            <div className="detail-merchant">{current.merchant}</div>
            <div className="detail-meta">
              {receipt.location} · {formatShortDate(receipt.date)} · {receipt.category}
            </div>
          </div>
          <div className="detail-amount">
            {formatAmount({ ...receipt, ...current })}
          </div>
        </div>

        <StatusBanner receipt={receipt} decision={decision} onUndo={onUndo} />

        {businessPersonalCall ? (
          <BusinessOrPersonalPanel receipt={receipt} />
        ) : (
          <div className="detail-card">
            <div className="detail-card-title-row">
              <div className="detail-card-title">Extracted data</div>
              {!editing && !isDecided && (
                <button type="button" className="link-button" onClick={startEditing}>
                  Correct
                </button>
              )}
            </div>

            {editing ? (
              <CorrectionForm
                draft={draft}
                setDraft={setDraft}
                onSave={saveCorrection}
                onCancel={() => setEditing(false)}
              />
            ) : (
              <FieldList fields={current} />
            )}
          </div>
        )}

        <div className="detail-card">
          <div className="detail-card-title">Why it stopped</div>
          <p className="detail-flag-text">
            {receipt.flag ?? "No flag recorded."}
          </p>
        </div>

        <div className="detail-card">
          <div className="detail-card-title">Audit trail</div>
          <div className="audit-trail">
            {buildAuditTrail(receipt, decision).map((line, i) => (
              <div key={i}>{line}</div>
            ))}
          </div>
        </div>
      </div>

      <div className="decision-bar">
        <div className="decision-bar-status">
          Item {position} of {total} ·{" "}
          {isDecided
            ? "will sync to FreeAgent once that integration ships"
            : "nothing reaches FreeAgent until you approve"}
        </div>
        {!isDecided && !businessPersonalCall && (
          <div className="decision-bar-actions">
            <button type="button" className="button button-ghost" onClick={() => onReject(receipt.id)}>
              Reject
            </button>
            <button type="button" className="button button-primary" onClick={() => onApprove(receipt.id)}>
              Approve
            </button>
          </div>
        )}
        {!isDecided && businessPersonalCall && (
          <div className="decision-bar-actions">
            <button type="button" className="button button-ghost" onClick={() => onReject(receipt.id)}>
              Reject
            </button>
            <button type="button" className="button button-outline" onClick={() => decide("personal")}>
              Personal
            </button>
            <button type="button" className="button button-primary" onClick={() => decide("business")}>
              Business
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function StatusBanner({ receipt, decision, onUndo }) {
  if (!decision) return null;
  const label =
    decision.action === "approved"
      ? "Approved"
      : decision.action === "corrected"
      ? "Corrected & approved"
      : "Rejected — kept for review, not deleted";
  return (
    <div className={`status-banner status-banner-${decision.action}`}>
      <span>{label}</span>
      <button type="button" className="link-button" onClick={() => onUndo(receipt.id)}>
        Undo
      </button>
    </div>
  );
}

function BusinessOrPersonalPanel({ receipt }) {
  return (
    <div className="detail-card business-personal-panel">
      <div className="detail-card-title">Business or personal?</div>
      <div className="business-personal-grid">
        <div className="business-personal-box">
          <div className="business-personal-box-label">What we know</div>
          <p>
            {receipt.merchant} in {receipt.location}, {formatShortDate(receipt.date)}
            {receipt.paymentMatch
              ? ` · matched to ${receipt.paymentMatch}`
              : " · no matching bank transaction"}
            .
          </p>
        </div>
        <div className="business-personal-box">
          <div className="business-personal-box-label">Why we are asking</div>
          <p>{receipt.flag}</p>
        </div>
      </div>
    </div>
  );
}

function FieldList({ fields }) {
  const rows = [
    ["Merchant", fields.merchant],
    ["Date", formatShortDate(fields.date)],
    ["Category", fields.category],
    ["Total", formatAmount({ currency: fields.currency, total: fields.total })],
    [
      "VAT",
      fields.vat == null
        ? "Not shown on receipt"
        : formatAmount({ currency: fields.currency, total: fields.vat }),
    ],
    ["Card", fields.card === "personal" ? "Personal card" : "Business card"],
    ["Matched to", fields.paymentMatch ?? "No transaction matched"],
  ];
  return (
    <div className="field-list">
      {rows.map(([label, value]) => (
        <div className="field-row" key={label}>
          <div className="field-label">{label}</div>
          <div className="field-value">{value}</div>
        </div>
      ))}
    </div>
  );
}

function CorrectionForm({ draft, setDraft, onSave, onCancel }) {
  function set(key) {
    return (e) => {
      const raw = e.target.value;
      setDraft((d) => ({ ...d, [key]: raw }));
    };
  }

  return (
    <form className="correction-form" onSubmit={onSave}>
      <label>
        Merchant
        <input value={draft.merchant} onChange={set("merchant")} required />
      </label>
      <label>
        Date
        <input type="date" value={draft.date} onChange={set("date")} required />
      </label>
      <label>
        Category
        <input value={draft.category} onChange={set("category")} required />
      </label>
      <div className="correction-form-row">
        <label>
          Currency
          <input value={draft.currency} onChange={set("currency")} maxLength={3} required />
        </label>
        <label>
          Total
          <input type="number" step="0.01" value={draft.total} onChange={set("total")} required />
        </label>
        <label>
          VAT
          <input
            type="number"
            step="0.01"
            value={draft.vat ?? ""}
            placeholder="Not shown"
            onChange={(e) => setDraft((d) => ({ ...d, vat: e.target.value === "" ? null : e.target.value }))}
          />
        </label>
      </div>
      <label>
        Card used
        <select value={draft.card} onChange={set("card")}>
          <option value="business">Business</option>
          <option value="personal">Personal</option>
        </select>
      </label>
      <label>
        Matched transaction
        <input
          value={draft.paymentMatch ?? ""}
          placeholder="No transaction matched"
          onChange={(e) => setDraft((d) => ({ ...d, paymentMatch: e.target.value || null }))}
        />
      </label>
      <div className="correction-form-actions">
        <button type="button" className="button button-ghost" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="button button-primary">
          Save correction
        </button>
      </div>
    </form>
  );
}

function fieldsFrom(receipt, decision) {
  if (decision?.correctedFields) return decision.correctedFields;
  const { merchant, date, category, currency, total, vat, card, paymentMatch } = receipt;
  return { merchant, date, category, currency, total, vat, card, paymentMatch };
}

function isBusinessPersonalCall(flag) {
  return Boolean(flag) && /business\s+or\s+personal/i.test(flag);
}

function buildAuditTrail(receipt, decision) {
  const lines = [];
  lines.push(
    `${formatShortDate(receipt.date)} · captured via ${receipt.source === "email" ? "email" : "photo capture"}`
  );
  lines.push(receipt.paymentMatch ? `matched to ${receipt.paymentMatch}` : "no matching bank transaction found");
  if (receipt.flag) lines.push(`held for review — ${receipt.flag}`);
  if (decision?.action === "approved") lines.push("approved by you");
  else if (decision?.action === "corrected") lines.push("corrected and approved by you");
  else if (decision?.action === "rejected") lines.push("rejected by you");
  else lines.push("awaiting your decision");
  return lines;
}
